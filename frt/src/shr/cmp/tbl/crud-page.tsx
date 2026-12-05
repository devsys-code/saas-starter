import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { normalizeApiError, type ApiError, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CsvColumn } from '../../utl/export.utl.ts';
import { useCrudTable, type OrderDir } from '../../utl/hks/useCrudTable.ts';
import { useExport } from '../../utl/hks/useExport.ts';
import { Button } from '../frm/button.tsx';
import { ErrorAlert } from '../uix/alert.tsx';
import { HeaderActions } from '../uix/header-actions.tsx';
import { LoadingSpinner } from '../uix/loading.tsx';
import { FormModal } from '../uix/modal.tsx';
import { CrudActionButtons } from './crud-action-buttons.tsx';
import { DataTable, type ColumnDef } from './table.tsx';
import { TableFooter } from './table-footer.tsx';
import { TableHeader } from './table-header.tsx';
import { TableTbody } from './table-tbody.tsx';
import { TableThead } from './table-thead.tsx';

export interface CrudService<TRow, TCreate, TUpdate> {
  list: (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ) => Promise<PaginatedResult<TRow>>;
  detail?: (id: string, isActive?: boolean, signal?: AbortSignal) => Promise<TRow>;
  create: (payload: TCreate) => Promise<TRow>;
  update: (id: string, payload: TUpdate) => Promise<TRow>;
  remove: (id: string) => Promise<void>;
  restore: (id: string) => Promise<TRow>;
}

export interface CrudFormRenderProps<TRow, TCreate, TUpdate> {
  initialData: TRow | null;
  onSubmitCreate: (payload: TCreate) => Promise<void>;
  onSubmitUpdate: (id: string, payload: TUpdate) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
}

export interface CrudModulePageProps<TRow extends { id: string }, TCreate, TUpdate> {
  title: string;
  subtitle?: string;
  entityName: string;
  exportFilename: string;
  columns: ColumnDef<TRow>[];
  service: CrudService<TRow, TCreate, TUpdate>;
  canWrite: boolean;
  canDelete: boolean;
  canRestore: boolean;
  defaultOrderBy?: string;
  defaultOrderDir?: OrderDir;
  getRecordLabel?: (row: TRow) => string;
  renderForm: (props: CrudFormRenderProps<TRow, TCreate, TUpdate>) => ReactNode;
  renderDetail: (row: TRow) => ReactNode;
}

const ConfirmActionBody = ({
  type,
  entityName,
  label,
  isSubmitting,
  onCancel,
  onConfirm,
}: {
  type: 'delete' | 'restore';
  entityName: string;
  label: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) => {
  const { t } = useI18n();
  return (
    <div className="space-y-4 text-xs text-foreground">
      <p>
        {t(type === 'delete' ? 'table.confirmDeleteMsg' : 'table.confirmRestoreMsg', {
          entity: entityName.toLowerCase(),
          label,
        })}
      </p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel} disabled={isSubmitting}>
          {t('common.cancel')}
        </Button>
        <Button
          variant={type === 'delete' ? 'danger' : 'primary'}
          isLoading={isSubmitting}
          onClick={onConfirm}
        >
          {type === 'delete' ? t('common.delete') : t('common.restore')}
        </Button>
      </div>
    </div>
  );
};

export const CrudModulePage = <TRow extends { id: string }, TCreate, TUpdate>({
  title,
  subtitle,
  entityName,
  exportFilename,
  columns,
  service,
  canWrite,
  canDelete,
  canRestore,
  defaultOrderBy = 'created_at',
  defaultOrderDir = 'desc',
  getRecordLabel,
  renderForm,
  renderDetail,
}: CrudModulePageProps<TRow, TCreate, TUpdate>) => {
  const { t } = useI18n();
  const table = useCrudTable<TRow>({
    fetchList: service.list,
    defaultOrderBy,
    defaultOrderDir,
  });

  const csvColumns: CsvColumn<TRow>[] = columns
    .filter((col) => typeof col.csvAccessor === 'function')
    .map((col) => ({
      key: col.key,
      header: col.header,
      accessor: col.csvAccessor!,
    }));

  const { isExporting, exportError, runExport } = useExport<TRow, Record<string, unknown>>({
    filename: exportFilename,
    columns: csvColumns,
    fetchAll: service.list,
  });

  const [formOpen, setFormOpen] = useState(false);
  const [editingRow, setEditingRow] = useState<TRow | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<ApiError | null>(null);

  const [detailRow, setDetailRow] = useState<TRow | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<ApiError | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    type: 'delete' | 'restore';
    row: TRow;
  } | null>(null);
  const [confirmSubmitting, setConfirmSubmitting] = useState(false);
  const [confirmError, setConfirmError] = useState<ApiError | null>(null);
  const detailAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      detailAbortRef.current?.abort();
    };
  }, []);

  const openDetailModal = (row: TRow) => {
    detailAbortRef.current?.abort();
    setDetailRow(row);
    setDetailError(null);

    if (!service.detail) {
      setDetailLoading(false);
      return;
    }

    const controller = new AbortController();
    detailAbortRef.current = controller;
    setDetailLoading(true);

    service
      .detail(row.id, table.isActive, controller.signal)
      .then((fresh) => {
        if (!controller.signal.aborted) {
          setDetailRow(fresh);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setDetailError(normalizeApiError(err));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      });
  };

  const closeDetailModal = () => {
    detailAbortRef.current?.abort();
    setDetailRow(null);
    setDetailError(null);
    setDetailLoading(false);
  };

  const openCreateModal = () => {
    setEditingRow(null);
    setModalError(null);
    setFormOpen(true);
  };

  const openEditModal = (row: TRow) => {
    setEditingRow(row);
    setModalError(null);
    setFormOpen(true);
  };

  const closeFormModal = () => {
    if (isSubmitting) return;
    setFormOpen(false);
    setEditingRow(null);
    setModalError(null);
  };

  const handleSubmitCreate = async (payload: TCreate) => {
    setIsSubmitting(true);
    setModalError(null);
    try {
      await service.create(payload);
      setIsSubmitting(false);
      setFormOpen(false);
      setEditingRow(null);
      table.refresh();
    } catch (err) {
      setModalError(normalizeApiError(err));
      setIsSubmitting(false);
    }
  };

  const handleSubmitUpdate = async (id: string, payload: TUpdate) => {
    setIsSubmitting(true);
    setModalError(null);
    try {
      await service.update(id, payload);
      setIsSubmitting(false);
      setFormOpen(false);
      setEditingRow(null);
      table.refresh();
    } catch (err) {
      setModalError(normalizeApiError(err));
      setIsSubmitting(false);
    }
  };

  const handleConfirmSubmit = async () => {
    if (!confirmAction) return;
    setConfirmSubmitting(true);
    setConfirmError(null);
    try {
      if (confirmAction.type === 'delete') {
        await service.remove(confirmAction.row.id);
      } else {
        await service.restore(confirmAction.row.id);
      }
      setConfirmSubmitting(false);
      setConfirmAction(null);
      table.refresh();
    } catch (err) {
      setConfirmError(normalizeApiError(err));
      setConfirmSubmitting(false);
    }
  };

  const activeFilterCount = Object.keys(table.columnFilters).length;
  const idFilterActive = Boolean(table.columnFilters.id);
  const allSelected =
    table.rows.length > 0 && table.rows.every((row) => table.selectedIds.has(row.id));

  const handleToggleIdFilter = () => {
    if (idFilterActive) {
      table.clearSelection();
      table.setColumnFilter('id', '');
      return;
    }
    if (table.selectedIds.size > 0) {
      table.setColumnFilter('id', [...table.selectedIds].join(','));
    }
  };

  return (
    <div className="flex flex-col flex-1 min-w-0 min-h-0">
      <HeaderActions title={title} subtitle={subtitle} />

      {table.error ? <ErrorAlert error={table.error} className="mb-2" /> : null}
      {exportError ? <ErrorAlert error={exportError} className="mb-2" /> : null}

      <div className="flex flex-col flex-1 min-w-0 min-h-[260px] bg-surface border border-slate-300 dark:border-zinc-700 rounded-lg overflow-hidden">
        <TableHeader
          search={table.search}
          onSearchChange={table.setSearch}
          isActive={table.isActive}
          onIsActiveChange={table.setIsActive}
          activeFilterCount={activeFilterCount}
          onClearFilters={table.clearFilters}
          selectedCount={table.selectedIds.size}
          idFilterActive={idFilterActive}
          onToggleIdFilter={handleToggleIdFilter}
          onRefresh={() => {
            table.clearSelection();
            table.clearFilters();
            table.refresh();
          }}
          isLoading={table.isLoading}
          canWrite={canWrite}
          entityName={entityName}
          onAdd={openCreateModal}
          canExport={csvColumns.length > 0}
          isExporting={isExporting}
          onExport={({ formats, compressed }) => {
            const params = table.buildQueryParams(0);
            if (table.selectedIds.size > 0) {
              params.id = [...table.selectedIds].join(',');
            }
            void runExport({ filter: params, formats, compressed });
          }}
        />

        <DataTable>
          <TableThead
            columns={columns}
            orderBy={table.orderBy}
            orderDir={table.orderDir}
            onSort={table.toggleSort}
            columnFilters={table.columnFilters}
            onFilterChange={table.setColumnFilter}
            allSelected={allSelected}
            onToggleSelectAll={table.toggleSelectAll}
            hasRows={table.rows.length > 0}
          />
          <TableTbody
            rows={table.rows}
            columns={columns}
            isLoading={table.isLoading}
            selectedIds={table.selectedIds}
            onToggleSelect={table.toggleSelect}
            renderActions={(row) => (
              <CrudActionButtons
                isActive={table.isActive}
                canWrite={canWrite}
                canDelete={canDelete}
                canRestore={canRestore}
                recordLabel={getRecordLabel?.(row) ?? row.id}
                onDetail={() => openDetailModal(row)}
                onEdit={() => openEditModal(row)}
                onDelete={() => {
                  setConfirmError(null);
                  setConfirmAction({ type: 'delete', row });
                }}
                onRestore={() => {
                  setConfirmError(null);
                  setConfirmAction({ type: 'restore', row });
                }}
              />
            )}
          />
        </DataTable>

        <TableFooter
          count={table.count}
          page={table.page}
          size={table.size}
          lastPage={table.lastPage}
          onPageChange={table.setPage}
          onSizeChange={table.setSize}
          isLoading={table.isLoading}
        />
      </div>

      <FormModal
        isOpen={formOpen}
        onClose={closeFormModal}
        title={entityName}
        error={modalError}
        onDismissError={() => setModalError(null)}
      >
        {formOpen
          ? renderForm({
              initialData: editingRow,
              onSubmitCreate: handleSubmitCreate,
              onSubmitUpdate: handleSubmitUpdate,
              onCancel: closeFormModal,
              isSubmitting,
            })
          : null}
      </FormModal>

      <FormModal
        isOpen={Boolean(detailRow)}
        onClose={closeDetailModal}
        title={entityName}
        error={detailError}
      >
        {detailLoading ? (
          <div className="mb-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <LoadingSpinner size={12} />
            <span>{t('table.updatingDetail')}</span>
          </div>
        ) : null}
        {detailRow ? renderDetail(detailRow) : null}
      </FormModal>

      <FormModal
        isOpen={Boolean(confirmAction)}
        onClose={() => {
          if (!confirmSubmitting) {
            setConfirmAction(null);
            setConfirmError(null);
          }
        }}
        title={t(
          confirmAction?.type === 'delete' ? 'table.confirmDeleteTitle' : 'table.confirmRestoreTitle',
          { entity: entityName },
        )}
        error={confirmError}
        maxWidthClass="max-w-sm"
      >
        {confirmAction ? (
          <ConfirmActionBody
            type={confirmAction.type}
            entityName={entityName}
            label={getRecordLabel?.(confirmAction.row) ?? confirmAction.row.id}
            isSubmitting={confirmSubmitting}
            onCancel={() => setConfirmAction(null)}
            onConfirm={handleConfirmSubmit}
          />
        ) : null}
      </FormModal>
    </div>
  );
};
