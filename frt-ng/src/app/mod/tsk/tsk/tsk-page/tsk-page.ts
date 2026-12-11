import { Component, computed, inject, signal } from '@angular/core';
import {
  injectMutation,
  injectQuery,
  keepPreviousData,
  QueryClient,
} from '@tanstack/angular-query-experimental';
import type { ExportPayload } from '../../../../cor/export';
import { ApiRequestError } from '../../../../cor/http-types';
import { I18n } from '../../../../cor/i18n';
import { CrudPage } from '../../../../utl/tbl/crud-page/crud-page';
import { Alert } from '../../../../utl/uix/alert/alert';
import { Loading } from '../../../../utl/uix/loading/loading';
import { Modal } from '../../../../utl/uix/modal/modal';
import { TASK_QUERY_KEYS, TskService } from '../tsk.service';
import type { Task, TaskFilter } from '../tsk.type';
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

@Component({
  selector: 'app-tsk-page',
  host: {
    class: 'flex min-h-0 flex-1 flex-col',
  },
  imports: [CrudPage, Alert, Loading, Modal, TskList, TskForm, TskDetail],
  templateUrl: './tsk-page.html',
  styleUrl: './tsk-page.css',
})
export class TskPage {
  protected readonly i18n = inject(I18n);
  private readonly tsk = inject(TskService);
  private readonly qc = inject(QueryClient);

  protected readonly params = signal<TaskFilter>({ ...INITIAL_PARAMS });
  protected readonly formOpen = signal(false);
  protected readonly editingTask = signal<Task | null>(null);
  protected readonly detailTarget = signal<{ id: string; isActive: boolean } | null>(null);
  protected readonly bannerError = signal<string | null>(null);
  protected readonly formError = signal<string | null>(null);
  protected readonly isExporting = signal(false);

  protected readonly listQuery = injectQuery(() => ({
    queryKey: TASK_QUERY_KEYS.list(this.params()),
    queryFn: () => this.tsk.listTask(this.params()),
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

  protected onParamsChange(patch: Partial<TaskFilter>): void {
    this.params.update((prev) => ({ ...prev, ...patch }));
  }

  protected onClearFilters(): void {
    this.params.update((prev) => ({
      ...INITIAL_PARAMS,
      page: 1,
      size: prev.size,
      ordering: prev.ordering,
    }));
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

  protected async onSubmitForm(payload: Partial<Task>): Promise<void> {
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
    }
  }

  protected async onDelete(task: Task): Promise<void> {
    if (!task.id || !window.confirm(this.i18n.t('common.confirmDelete'))) return;
    this.bannerError.set(null);
    try {
      await this.deleteMutation.mutateAsync(task.id);
      if (this.detailTarget()?.id === task.id) this.detailTarget.set(null);
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    }
  }

  protected async onRestore(task: Task): Promise<void> {
    if (!task.id || !window.confirm(this.i18n.t('common.confirmRestore'))) return;
    this.bannerError.set(null);
    try {
      await this.restoreMutation.mutateAsync(task.id);
      if (this.detailTarget()?.id === task.id) this.detailTarget.set(null);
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
      await this.tsk.exportTasks(exportParams, event.payload, this.i18n.t('task.exportEmpty'));
    } catch (err) {
      this.bannerError.set(this.extractError(err));
    } finally {
      this.isExporting.set(false);
    }
  }
}
