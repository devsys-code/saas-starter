import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, signal, TemplateRef } from '@angular/core';
import type { Observable } from 'rxjs';
import { I18nService } from '../../cor/i18n/i18n.service';
import { normalizeApiError } from '../../cor/ser/errors';
import type { ApiError } from '../../cor/ser/models';
import type { CrudApi } from '../api/crud-api';
import { CrudActionButtons } from '../tbl/crud-action-buttons';
import type { ColumnDef, CrudTable } from '../tbl/crud-table';
import { TableFooter } from '../tbl/table-footer';
import { TableHeader } from '../tbl/table-header';
import { TableFilterPopover } from '../tbl/table-filter-popover';
import { exportRows, type ExportColumn } from '../utl/export.utl';
import { AppButton } from './frm/button';
import { ErrorAlert } from './uix/alert';
import { AppIcon } from './uix/icon';
import { IconButton } from './uix/icon-button';
import { FormModal } from './uix/modal';

@Component({
  selector: 'app-crud-module-page',
  imports: [
    NgTemplateOutlet,
    TableHeader,
    TableFooter,
    TableFilterPopover,
    CrudActionButtons,
    FormModal,
    ErrorAlert,
    AppIcon,
    IconButton,
    AppButton,
  ],
  template: `
    <div class="flex h-full min-h-0 flex-col">
      <div class="mb-1 flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div class="min-w-0">
          <h1 class="truncate text-sm font-semibold leading-tight text-foreground">{{ title() }}</h1>
        </div>
      </div>

      @if (table().error(); as err) {
        <app-error-alert [error]="err" extraClass="mb-2" />
      }

      <div class="flex min-h-[260px] flex-1 flex-col overflow-hidden rounded-lg border border-slate-300 bg-surface dark:border-zinc-700">
        <app-table-header
          [search]="table().search()"
          [isActive]="table().isActive()"
          [activeFilterCount]="table().activeFilterCount()"
          [selectedCount]="table().selectedIds().size"
          [idFilterActive]="table().idFilterActive()"
          [isLoading]="table().list.isLoading()"
          [canWrite]="canWrite()"
          [entityName]="entityName()"
          [canExport]="true"
          [isExporting]="exporting()"
          (searchChange)="table().setSearch($event)"
          (isActiveChange)="table().setActive($event)"
          (clearFilters)="table().clearFilters()"
          (toggleIdFilter)="table().toggleIdFilter()"
          (refresh)="table().refreshAndClear()"
          (add)="openCreate()"
          (exportRequested)="handleExport($event)"
        />

        <div class="table-scroll min-h-0 flex-1 overflow-auto">
          <table class="w-full border-collapse text-left text-xs">
            <thead class="sticky top-0 z-10 bg-slate-100 shadow-[0_1px_0_0_var(--color-border)] dark:bg-zinc-800">
              <tr class="h-[26px] border-b border-slate-200 dark:border-zinc-700">
                <th class="h-[26px] w-10 border-r border-slate-200 px-2 py-0 text-center dark:border-zinc-700">
                  <label class="flex h-full items-center justify-center">
                    <input
                      type="checkbox"
                      [checked]="table().allSelected() && table().rows().length > 0"
                      [disabled]="table().rows().length === 0"
                      (change)="table().toggleSelectAll()"
                      [attr.aria-label]="i18n.t('table.selectAll')"
                      class="h-3.5 w-3.5 cursor-pointer rounded border border-input bg-background accent-primary"
                    />
                  </label>
                </th>

                <th class="h-[26px] w-20 whitespace-nowrap border-r border-slate-200 px-2 py-0 text-center text-xs font-medium text-muted-foreground dark:border-zinc-700">
                  {{ i18n.t('common.actions') }}
                </th>

                @for (col of columns(); track col.key; let isLast = $last) {
                  <th
                    [class]="
                      'group/th h-[26px] whitespace-nowrap border-slate-200 px-2 py-0 text-xs font-medium text-muted-foreground dark:border-zinc-700 ' +
                      (isLast ? '' : 'border-r')
                    "
                  >
                    <div
                      [class]="
                        'flex h-full items-center gap-1.5 ' +
                        (col.align === 'right'
                          ? 'justify-end text-right'
                          : col.align === 'center'
                            ? 'justify-center text-center'
                            : 'justify-start text-left')
                      "
                    >
                      @if (col.sortable) {
                        <button
                          type="button"
                          (click)="table().toggleSort(col.key)"
                          class="cursor-pointer select-none border-0 bg-transparent p-0 text-left hover:text-foreground"
                        >
                          {{ col.header }}
                        </button>
                      } @else {
                        <span>{{ col.header }}</span>
                      }

                      @if (col.sortable && table().orderBy() === col.key) {
                        <app-icon-button
                          [icon]="table().orderDir() === 'desc' ? 'arrow-down' : 'arrow-up'"
                          [label]="i18n.t('table.sortBy', { label: col.header })"
                          [size]="11"
                          extraClass="text-primary!"
                          (clicked)="table().toggleSort(col.key)"
                        />
                      }

                      @if (col.filter) {
                        <app-table-filter-popover
                          [columnHeader]="col.header"
                          [filter]="col.filter"
                          [values]="table().columnFilters()"
                          (filterChange)="table().setColumnFilter($event.key, $event.value)"
                        />
                      }
                    </div>
                  </th>
                }
              </tr>
            </thead>

            <tbody>
              @if (table().list.isLoading() && table().rows().length === 0) {
                <tr>
                  <td [attr.colspan]="columns().length + 2" class="px-2 py-8 text-center text-xs text-muted">
                    <div class="inline-flex items-center gap-2">
                      <app-icon name="loader-2" [size]="14" [spin]="true" />
                      <span>{{ i18n.t('table.loadingRows') }}</span>
                    </div>
                  </td>
                </tr>
              } @else if (!table().list.isLoading() && table().rows().length === 0) {
                <tr>
                  <td [attr.colspan]="columns().length + 2" class="px-2 py-8 text-center text-sm text-muted">
                    {{ i18n.t('table.empty') }}
                  </td>
                </tr>
              } @else {
                @for (row of table().rows(); track row.id) {
                  <tr
                    [class]="rowClass(row)"
                  >
                    <td class="h-[26px] w-10 border-r border-border px-2 py-0 text-center">
                      <label class="flex h-full items-center justify-center">
                        <input
                          type="checkbox"
                          [checked]="table().selectedIds().has(row.id)"
                          (change)="table().toggleSelect(row.id)"
                          [attr.aria-label]="i18n.t('table.selectRow', { id: row.id })"
                          class="h-3.5 w-3.5 cursor-pointer rounded border border-input bg-background accent-primary"
                        />
                      </label>
                    </td>

                    <td class="h-[26px] w-20 whitespace-nowrap border-r border-border px-2 py-0 text-center align-middle">
                      <div class="flex items-center justify-center whitespace-nowrap">
                        <app-crud-action-buttons
                          [isActive]="table().isActive()"
                          [canWrite]="canWrite()"
                          [canDelete]="canDelete()"
                          [canRestore]="effectiveCanRestore()"
                          [recordLabel]="recordLabel(row)"
                          (detail)="openDetail(row)"
                          (edit)="openEdit(row)"
                          (remove)="requestConfirm('delete', row)"
                          (restore)="requestConfirm('restore', row)"
                        />
                      </div>
                    </td>

                    @for (col of columns(); track col.key; let isLast = $last) {
                      <td
                        [class]="
                          'h-[26px] border-border px-2 py-0 align-middle text-xs text-foreground ' +
                          (isLast ? '' : 'border-r ') +
                          (col.align === 'right'
                            ? 'text-right'
                            : col.align === 'center'
                              ? 'text-center'
                              : 'text-left')
                        "
                      >
                        <div class="table-cell-scroll max-w-[260px] overflow-x-auto whitespace-nowrap">
                          @if (col.cellTemplate) {
                            <ng-container [ngTemplateOutlet]="col.cellTemplate" [ngTemplateOutletContext]="{ $implicit: row }" />
                          } @else if (col.cell) {
                            {{ col.cell(row) }}
                          }
                        </div>
                      </td>
                    }
                  </tr>
                }
              }
            </tbody>
          </table>
        </div>

        <app-table-footer
          [count]="table().count()"
          [page]="table().page()"
          [size]="table().size()"
          [lastPage]="table().lastPage()"
          [isLoading]="table().list.isLoading()"
          (pageChange)="table().setPage($event)"
          (sizeChange)="table().setSize($event)"
        />
      </div>

      <!-- Create / Edit Modal -->
      <app-form-modal
        [isOpen]="mode() === 'create' || mode() === 'edit'"
        [title]="entityName()"
        [error]="modalError()"
        (closed)="close()"
        (dismissError)="modalError.set(null)"
      >
        <ng-container
          [ngTemplateOutlet]="formTemplate()"
          [ngTemplateOutletContext]="{ $implicit: current(), save: save, cancel: closeFn, isSubmitting: saving() }"
        />
      </app-form-modal>

      <!-- Detail Modal -->
      <app-form-modal
        [isOpen]="mode() === 'detail'"
        [title]="entityName()"
        [error]="detailError()"
        (closed)="close()"
        (dismissError)="detailError.set(null)"
      >
        @if (detailLoading()) {
          <div class="mb-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <app-icon name="loader-2" [size]="12" [spin]="true" />
            <span>{{ i18n.t('table.updatingDetail') }}</span>
          </div>
        }
        @if (current(); as detailRow) {
          <ng-container [ngTemplateOutlet]="detailTemplate()" [ngTemplateOutletContext]="{ $implicit: detailRow }" />
        }
      </app-form-modal>

      <!-- Confirm Delete / Restore Modal -->
      <app-form-modal
        [isOpen]="confirmAction() !== null"
        [title]="confirmTitle()"
        [error]="confirmError()"
        maxWidthClass="max-w-sm"
        (closed)="closeConfirm()"
        (dismissError)="confirmError.set(null)"
      >
        @if (confirmAction(); as action) {
          <div class="space-y-4 text-xs text-foreground">
            <p>
              {{
                i18n.t(
                  action.type === 'delete' ? 'table.confirmDeleteMsg' : 'table.confirmRestoreMsg',
                  { entity: entityName().toLowerCase(), label: recordLabel(action.row) }
                )
              }}
            </p>
            <div class="flex justify-end gap-2">
              <app-button variant="outline" [disabled]="confirmSubmitting()" (clicked)="closeConfirm()">
                {{ i18n.t('common.cancel') }}
              </app-button>
              <app-button
                [variant]="action.type === 'delete' ? 'danger' : 'primary'"
                [isLoading]="confirmSubmitting()"
                (clicked)="executeConfirm()"
              >
                {{ action.type === 'delete' ? i18n.t('common.delete') : i18n.t('common.restore') }}
              </app-button>
            </div>
          </div>
        }
      </app-form-modal>
    </div>
  `,
})
export class CrudModulePage<T extends { id: string }, TCreate, TUpdate> {
  readonly i18n = inject(I18nService);
  readonly title = input.required<string>();
  readonly entityName = input.required<string>();
  readonly columns = input.required<ColumnDef<T>[]>();
  readonly table = input.required<CrudTable<T>>();
  readonly service = input.required<CrudApi<T, TCreate, TUpdate>>();
  readonly canWrite = input(false);
  readonly canDelete = input(false);
  readonly canRestore = input<boolean | undefined>(undefined);
  readonly getRecordLabel = input<((row: T) => string) | undefined>(undefined);
  readonly formTemplate = input.required<
    TemplateRef<{
      $implicit: T | null;
      save: (payload: TCreate | TUpdate) => void;
      cancel: () => void;
      isSubmitting: boolean;
    }>
  >();
  readonly detailTemplate = input.required<TemplateRef<{ $implicit: T | null }>>();

  protected readonly effectiveCanRestore = computed(() => this.canRestore() ?? this.canDelete());
  readonly mode = signal<'closed' | 'create' | 'edit' | 'detail'>('closed');
  readonly current = signal<T | null>(null);
  readonly saving = signal(false);
  readonly modalError = signal<ApiError | string | null>(null);
  readonly detailLoading = signal(false);
  readonly detailError = signal<ApiError | string | null>(null);
  readonly confirmAction = signal<{ type: 'delete' | 'restore'; row: T } | null>(null);
  readonly confirmSubmitting = signal(false);
  readonly confirmError = signal<ApiError | string | null>(null);
  readonly exporting = signal(false);

  protected readonly confirmTitle = computed(() => {
    const action = this.confirmAction();
    if (!action) return '';
    return this.i18n.t(
      action.type === 'delete' ? 'table.confirmDeleteTitle' : 'table.confirmRestoreTitle',
      { entity: this.entityName() },
    );
  });

  readonly save = (payload: TCreate | TUpdate): void => {
    this.persist(payload);
  };

  readonly closeFn = (): void => {
    this.close();
  };

  protected recordLabel(row: T): string {
    const fn = this.getRecordLabel();
    return fn ? fn(row) : row.id;
  }

  protected rowClass(row: T): string {
    const record = row as unknown as Record<string, unknown>;
    const isDeleted = Boolean(record['deleted_at']) || record['is_active'] === false;
    const isSelected = this.table().selectedIds().has(row.id);
    if (isDeleted) return 'h-[26px] border-b border-border bg-danger/10 text-muted transition-colors';
    if (isSelected) return 'h-[26px] border-b border-border bg-primary/5 transition-colors hover:bg-accent';
    return 'h-[26px] border-b border-border transition-colors hover:bg-accent';
  }

  openCreate(): void {
    this.current.set(null);
    this.modalError.set(null);
    this.saving.set(false);
    this.mode.set('create');
  }

  openEdit(row: T): void {
    this.current.set(row);
    this.modalError.set(null);
    this.saving.set(false);
    this.mode.set('edit');
  }

  openDetail(row: T): void {
    this.current.set(row);
    this.detailError.set(null);
    this.detailLoading.set(true);
    this.mode.set('detail');
    this.service().detail(row.id, this.table().isActive()).subscribe({
      next: (fresh) => {
        this.current.set(fresh);
        this.detailLoading.set(false);
      },
      error: (err: unknown) => {
        this.detailError.set(normalizeApiError(err));
        this.detailLoading.set(false);
      },
    });
  }

  close(): void {
    if (this.saving()) return;
    this.mode.set('closed');
    this.modalError.set(null);
    this.detailError.set(null);
  }

  protected requestConfirm(type: 'delete' | 'restore', row: T): void {
    this.confirmError.set(null);
    this.confirmAction.set({ type, row });
  }

  protected closeConfirm(): void {
    if (this.confirmSubmitting()) return;
    this.confirmAction.set(null);
    this.confirmError.set(null);
  }

  protected executeConfirm(): void {
    const action = this.confirmAction();
    if (!action) return;
    this.confirmSubmitting.set(true);
    this.confirmError.set(null);

    const req$: Observable<unknown> =
      action.type === 'delete'
        ? this.service().remove(action.row.id)
        : this.service().restore(action.row.id);

    req$.subscribe({
      next: () => {
        this.confirmSubmitting.set(false);
        this.confirmAction.set(null);
        this.table().refresh();
      },
      error: (error: unknown) => {
        this.confirmError.set(normalizeApiError(error));
        this.confirmSubmitting.set(false);
      },
    });
  }

  protected handleExport(payload: { formats: string[]; compressed: boolean }): void {
    const selected = this.table().selectedIds();
    const allRows = this.table().rows();
    const rowsToExport = selected.size > 0 ? allRows.filter((r) => selected.has(r.id)) : allRows;
    const cols: ExportColumn<T>[] = this.columns().map((col) => ({
      key: col.key,
      header: col.header,
      value: (r: T) => (col.cell ? col.cell(r) : String((r as Record<string, unknown>)[col.key] ?? '')),
    }));
    this.exporting.set(true);
    try {
      exportRows(rowsToExport, cols, this.entityName().toLowerCase(), payload.formats);
    } finally {
      this.exporting.set(false);
    }
  }

  private persist(payload: TCreate | TUpdate): void {
    const current = this.current();
    this.saving.set(true);
    this.modalError.set(null);
    const request = current
      ? this.service().update(current.id, payload as TUpdate)
      : this.service().create(payload as TCreate);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.mode.set('closed');
        this.table().refresh();
      },
      error: (error: unknown) => {
        this.modalError.set(normalizeApiError(error));
        this.saving.set(false);
      },
    });
  }
}
