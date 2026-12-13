import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@tanstack/angular-query-experimental';
import type { ExportPayload } from '../../../../cor/export';
import { ApiRequestError } from '../../../../cor/http-types';
import { I18n } from '../../../../cor/i18n';
import { Button } from '../../../../utl/frm/button/button';
import { CrudPage } from '../../../../utl/tbl/crud-page/crud-page';
import { Alert } from '../../../../utl/uix/alert/alert';
import { Loading } from '../../../../utl/uix/loading/loading';
import { Modal } from '../../../../utl/uix/modal/modal';
import { TASK_QUERY_KEYS, TskService } from '../tsk.service';
import { TASK_STATUS, type Task, type TaskFilter, type TaskStatus } from '../tsk.type';
import { TskDetail } from '../tsk-detail/tsk-detail';
import { TskForm } from '../tsk-form/tsk-form';
import { TskList } from '../tsk-list/tsk-list';

const INITIAL_PARAMS: TaskFilter = {
  page: 1,
  size: 10,
  ordering: '-created_at',
  search: '',
  is_active: true,
};

const ALLOWED_SIZES = new Set([10, 20, 50, 100, 500, 1000]);
const ALLOWED_ORDERING = new Set([
  'id', '-id',
  'title', '-title',
  'description', '-description',
  'status', '-status',
  'is_active', '-is_active',
  'created_at', '-created_at',
  'updated_at', '-updated_at',
  'deleted_at', '-deleted_at',
]);
const ALLOWED_STATUSES = new Set<string>(Object.values(TASK_STATUS));
const TEXT_FILTER_KEYS = [
  'title__contains', 'title__startswith', 'title__endswith', 'title__exact',
  'description__contains', 'description__startswith', 'description__endswith', 'description__exact',
] as const;
const DATE_FILTER_KEYS = [
  'created_at', 'created_at__gte', 'created_at__lte',
  'updated_at', 'updated_at__gte', 'updated_at__lte',
  'deleted_at', 'deleted_at__gte', 'deleted_at__lte',
] as const;
const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseTaskFilterFromQuery(query: Record<string, unknown>): TaskFilter {
  const next: TaskFilter = { ...INITIAL_PARAMS };

  const pageNum = Number(query['page']);
  if (Number.isInteger(pageNum) && pageNum >= 1) {
    next.page = pageNum;
  }

  const sizeNum = Number(query['size']);
  if (ALLOWED_SIZES.has(sizeNum)) {
    next.size = sizeNum;
  }

  if (typeof query['ordering'] === 'string' && ALLOWED_ORDERING.has(query['ordering'])) {
    next.ordering = query['ordering'];
  }

  if (typeof query['search'] === 'string') {
    next.search = query['search'];
  }

  if (query['is_active'] === 'false' || query['is_active'] === false) {
    next.is_active = false;
  } else if (query['is_active'] === 'true' || query['is_active'] === true) {
    next.is_active = true;
  }

  if (typeof query['status'] === 'string' && query['status'].trim()) {
    const valid = query['status']
      .split(',')
      .map((s) => s.trim())
      .filter((s) => ALLOWED_STATUSES.has(s));
    if (valid.length > 0) {
      next.status = valid.join(',') as TaskStatus;
    }
  }

  if (typeof query['id'] === 'string' && query['id'].trim()) {
    next.id = query['id'].trim();
  }

  for (const key of TEXT_FILTER_KEYS) {
    const val = query[key];
    if (typeof val === 'string' && val.trim()) {
      next[key] = val;
    }
  }

  for (const key of DATE_FILTER_KEYS) {
    const val = query[key];
    if (typeof val === 'string' && DATE_ONLY_RE.test(val.trim())) {
      next[key] = val.trim();
    }
  }

  return next;
}

export function serializeTaskFilterToQuery(params: TaskFilter): Record<string, string> {
  const out: Record<string, string> = {};
  if (params.page && params.page !== INITIAL_PARAMS.page) out['page'] = String(params.page);
  if (params.size && params.size !== INITIAL_PARAMS.size) out['size'] = String(params.size);
  if (params.ordering && params.ordering !== INITIAL_PARAMS.ordering) out['ordering'] = params.ordering;
  if (params.search) out['search'] = params.search;
  if (params.is_active === false) out['is_active'] = 'false';
  if (params.status) out['status'] = params.status;
  if (params.id) out['id'] = params.id;
  for (const key of TEXT_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  for (const key of DATE_FILTER_KEYS) {
    const val = params[key];
    if (typeof val === 'string' && val) out[key] = val;
  }
  return out;
}

@Component({
  selector: 'app-tsk-page',
  host: {
    class: 'flex min-h-0 flex-1 flex-col',
  },
  imports: [Button, CrudPage, Alert, Loading, Modal, TskList, TskForm, TskDetail],
  templateUrl: './tsk-page.html',
})
export class TskPage {
  protected readonly i18n = inject(I18n);
  private readonly tsk = inject(TskService);
  private readonly qc = inject(QueryClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly params = signal<TaskFilter>(
    parseTaskFilterFromQuery(this.route.snapshot.queryParams),
  );
  protected readonly formOpen = signal(false);
  protected readonly editingTask = signal<Task | null>(null);
  protected readonly detailTarget = signal<{ id: string; isActive: boolean } | null>(null);
  protected readonly confirmAction = signal<{ type: 'delete' | 'restore'; task: Task } | null>(null);
  protected readonly selectionResetTick = signal(0);
  protected readonly bannerError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly isExporting = signal(false);

  protected readonly listQuery = injectQuery(() => ({
    queryKey: TASK_QUERY_KEYS.list(this.params()),
    queryFn: ({ signal }) => this.tsk.listTask(this.params(), signal),
    placeholderData: keepPreviousData,
  }));

  protected readonly detailQuery = injectQuery(() => {
    const target = this.detailTarget();
    return {
      queryKey: TASK_QUERY_KEYS.detail(target?.id ?? '', target?.isActive ?? true),
      queryFn: () => this.tsk.detailTask(target!.id, target!.isActive),
      enabled: Boolean(target),
    };
  });

  protected readonly createMutation = injectMutation(() => ({
    mutationFn: (payload: Partial<Task>) => this.tsk.createTask(payload),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TASK_QUERY_KEYS.all }),
  }));

  protected readonly updateMutation = injectMutation(() => ({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<Task> }) =>
      this.tsk.updateTask(id, payload),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TASK_QUERY_KEYS.all }),
  }));

  protected readonly deleteMutation = injectMutation(() => ({
    mutationFn: (id: string) => this.tsk.deleteTask(id),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TASK_QUERY_KEYS.all }),
  }));

  protected readonly restoreMutation = injectMutation(() => ({
    mutationFn: (id: string) => this.tsk.restoreTask(id),
    onSuccess: () => this.qc.invalidateQueries({ queryKey: TASK_QUERY_KEYS.all }),
  }));

  protected readonly pageError = computed(
    () =>
      this.bannerError() ??
      (this.listQuery.error() ? this.extractError(this.listQuery.error()) : null),
  );

  protected extractError(err: unknown): string {
    return err instanceof ApiRequestError || err instanceof Error
      ? err.message
      : this.i18n.t('error.generic');
  }

  private syncUrl(next: TaskFilter): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: serializeTaskFilterToQuery(next),
      replaceUrl: true,
    });
  }

  protected onParamsChange(patch: Partial<TaskFilter>): void {
    this.params.update((prev) => {
      const next = { ...prev, ...patch };
      this.syncUrl(next);
      return next;
    });
  }

  protected onClearFilters(): void {
    this.params.update((prev) => {
      const next: TaskFilter = {
        ...INITIAL_PARAMS,
        page: 1,
        size: prev.size,
        ordering: prev.ordering,
      };
      this.syncUrl(next);
      return next;
    });
  }

  protected openCreate(): void {
    this.editingTask.set(null);
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openEdit(task: Task): void {
    this.editingTask.set(task);
    this.formError.set(null);
    this.formOpen.set(true);
  }

  protected openDetail(task: Task): void {
    if (!task.id) return;
    this.detailTarget.set({ id: task.id, isActive: task.is_active ?? true });
  }

  protected editFromDetail(task: Task): void {
    this.detailTarget.set(null);
    this.openEdit(task);
  }

  protected closeForm(): void {
    this.formOpen.set(false);
    this.editingTask.set(null);
  }

  private saving = false;

  protected async onSubmitForm(payload: Partial<Task>): Promise<void> {
    if (this.saving) return;
    this.saving = true;
    this.formError.set(null);
    try {
      const current = this.editingTask();
      if (current?.id) {
        await this.updateMutation.mutateAsync({ id: current.id, payload });
      } else {
        await this.createMutation.mutateAsync(payload);
      }
      this.closeForm();
    } catch (err) {
      this.formError.set(this.extractError(err));
    } finally {
      this.saving = false;
    }
  }

  protected onDelete(task: Task): void {
    if (!task.id) return;
    this.confirmAction.set({ type: 'delete', task });
  }

  protected onRestore(task: Task): void {
    if (!task.id) return;
    this.confirmAction.set({ type: 'restore', task });
  }

  protected closeConfirm(): void {
    this.confirmAction.set(null);
  }

  protected async executeConfirm(): Promise<void> {
    const action = this.confirmAction();
    if (!action?.task.id) return;
    this.confirmAction.set(null);
    this.bannerError.set(null);
    try {
      if (action.type === 'delete') {
        await this.deleteMutation.mutateAsync(action.task.id);
      } else {
        await this.restoreMutation.mutateAsync(action.task.id);
      }
      this.selectionResetTick.update((n) => n + 1);
      if (this.detailTarget()?.id === action.task.id) {
        this.detailTarget.set(null);
      }
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    }
  }

  protected async onExport(event: { payload: ExportPayload; selectedIds: string[] }): Promise<void> {
    this.bannerError.set(null);
    this.isExporting.set(true);
    try {
      const exportParams: TaskFilter =
        event.selectedIds.length > 0
          ? { ...this.params(), id: event.selectedIds.join(',') }
          : this.params();
      await this.tsk.exportTasks(
        exportParams,
        event.payload,
        this.i18n.t('task.exportEmpty'),
        (max, total) => this.i18n.t('table.exportLimitExceeded', { max, total }),
      );
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    } finally {
      this.isExporting.set(false);
    }
  }
}
