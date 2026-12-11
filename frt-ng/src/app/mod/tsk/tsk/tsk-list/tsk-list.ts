import { Component, computed, inject, input, output, signal } from '@angular/core';
import type { ExportPayload } from '../../../../cor/export';
import type { PaginatedResponse } from '../../../../cor/http-types';
import { I18n } from '../../../../cor/i18n';
import { CrudActionButtons } from '../../../../utl/tbl/crud-action-buttons/crud-action-buttons';
import { Table } from '../../../../utl/tbl/table/table';
import { TableFooter } from '../../../../utl/tbl/table-footer/table-footer';
import { TableHeader } from '../../../../utl/tbl/table-header/table-header';
import { TableTbody } from '../../../../utl/tbl/table-tbody/table-tbody';
import { TableThead, type TableColumn } from '../../../../utl/tbl/table-thead/table-thead';
import { Icon } from '../../../../utl/uix/icon/icon';
import { Loading } from '../../../../utl/uix/loading/loading';
import { StatusBadge } from '../../../../utl/uix/status-badge/status-badge';
import { TASK_STATUS, type Task, type TaskFilter } from '../tsk.type';

const IGNORED_FILTER_KEYS = new Set(['page', 'size', 'ordering', 'search', 'is_active']);

@Component({
  selector: 'app-tsk-list',
  imports: [
    CrudActionButtons,
    Table,
    TableFooter,
    TableHeader,
    TableTbody,
    TableThead,
    Icon,
    Loading,
    StatusBadge,
  ],
  host: {
    class: 'flex min-h-0 flex-1 flex-col',
  },
  templateUrl: './tsk-list.html',
  styleUrl: './tsk-list.css',
})
export class TskList {
  protected readonly i18n = inject(I18n);

  readonly data = input<PaginatedResponse<Task> | undefined>(undefined);
  readonly isLoading = input(false);
  readonly isExporting = input(false);
  readonly params = input.required<TaskFilter>();

  readonly paramsChanged = output<Partial<TaskFilter>>();
  readonly cleared = output<void>();
  readonly refreshed = output<void>();
  readonly created = output<void>();
  readonly exported = output<{ payload: ExportPayload; selectedIds: string[] }>();
  readonly detail = output<Task>();
  readonly edit = output<Task>();
  readonly remove = output<Task>();
  readonly restore = output<Task>();

  protected readonly selectedIds = signal<Set<string>>(new Set());

  protected readonly columns = computed<TableColumn[]>(() => [
    { key: 'id', label: 'ID', sortable: true },
    {
      key: 'created_at',
      label: this.i18n.t('task.field.createdAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'created_at' },
    },
    {
      key: 'title',
      label: this.i18n.t('task.field.title'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'title' },
    },
    {
      key: 'description',
      label: this.i18n.t('task.field.description'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'description' },
    },
    {
      key: 'status',
      label: this.i18n.t('task.field.status'),
      sortable: true,
      filter: {
        type: 'select',
        key: 'status',
        options: [
          { value: TASK_STATUS.RED, label: this.i18n.t('task.status.red') },
          { value: TASK_STATUS.YELLOW, label: this.i18n.t('task.status.yellow') },
          { value: TASK_STATUS.GREEN, label: this.i18n.t('task.status.green') },
        ],
      },
    },
    { key: 'is_active', label: this.i18n.t('task.field.isActive'), sortable: true },
  ]);

  protected readonly activeFilterCount = computed(
    () =>
      Object.entries(this.params()).filter(
        ([k, v]) => !IGNORED_FILTER_KEYS.has(k) && v !== undefined && v !== '',
      ).length,
  );

  protected readonly rows = computed(() => this.data()?.results ?? []);
  protected readonly count = computed(() => this.data()?.count ?? 0);
  protected readonly page = computed(() => this.data()?.page ?? this.params().page ?? 1);
  protected readonly size = computed(() => this.data()?.size ?? this.params().size ?? 10);
  protected readonly last = computed(() => this.data()?.last ?? 1);
  protected readonly from = computed(() =>
    this.count() === 0 ? 0 : (this.page() - 1) * this.size() + 1,
  );
  protected readonly to = computed(() => Math.min(this.count(), this.page() * this.size()));
  protected readonly allSelected = computed(
    () => this.rows().length > 0 && this.rows().every((r) => this.selectedIds().has(r.id ?? '')),
  );
  protected readonly isActiveView = computed(() => this.params().is_active !== false);
  protected readonly idFilterActive = computed(() => Boolean(this.params().id));

  protected onToggleAll(checked: boolean): void {
    this.selectedIds.set(checked ? new Set(this.rows().map((r) => r.id ?? '')) : new Set());
  }

  protected onToggleRow(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedIds.update((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected toggleSort(field: string): void {
    const next = this.params().ordering === field ? `-${field}` : field;
    this.paramsChanged.emit({ ordering: next, page: 1 });
  }

  protected onFilterApply(patch: Record<string, string | undefined>): void {
    this.paramsChanged.emit({ ...patch, page: 1 });
  }

  protected onClearFilters(): void {
    this.selectedIds.set(new Set());
    this.cleared.emit();
  }

  protected onToggleIdFilter(): void {
    if (this.idFilterActive()) {
      this.paramsChanged.emit({ id: undefined, page: 1 });
      return;
    }
    const sel = this.selectedIds();
    if (sel.size > 0) {
      this.paramsChanged.emit({ id: Array.from(sel).join(','), page: 1 });
    }
  }

  protected onExport(payload: ExportPayload): void {
    this.exported.emit({ payload, selectedIds: Array.from(this.selectedIds()) });
  }
}
