import { useState } from 'react';
import type { ExportPayload } from '../../../cor/export.ts';
import type { PaginatedResponse } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n.tsx';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { TableFooter } from '../../../utl/tbl/table-footer.tsx';
import { TableHeader } from '../../../utl/tbl/table-header.tsx';
import { TableTbody } from '../../../utl/tbl/table-tbody.tsx';
import { TableThead, type TableColumn } from '../../../utl/tbl/table-thead.tsx';
import { DataTable } from '../../../utl/tbl/table.tsx';
import { Icon } from '../../../utl/uix/icon.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { StatusBadge } from '../../../utl/uix/status-badge.tsx';
import { TASK_STATUS, type Task, type TaskFilter } from './tsk.type.ts';

export interface TaskListProps {
  data: PaginatedResponse<Task> | undefined;
  isLoading: boolean;
  isExporting: boolean;
  params: TaskFilter;
  onParamsChange: (patch: Partial<TaskFilter>) => void;
  onClearFilters: () => void;
  onRefresh: () => void;
  onCreate: () => void;
  onExport: (payload: ExportPayload, selectedIds: string[]) => void;
  onDetail: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onRestore: (task: Task) => void;
}

export function TaskList({
  data,
  isLoading,
  isExporting,
  params,
  onParamsChange,
  onClearFilters,
  onRefresh,
  onCreate,
  onExport,
  onDetail,
  onEdit,
  onDelete,
  onRestore,
}: TaskListProps) {
  const { t, formatDate } = useI18n();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSort = (field: string) => {
    const next = params.ordering === field ? `-${field}` : field;
    onParamsChange({ ordering: next, page: 1 });
  };

  const columns: TableColumn<Task>[] = [
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => (
        <span className="whitespace-nowrap font-mono text-[11px] text-foreground" title={row.id ?? ''}>
          {row.id ?? '—'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: t('task.field.createdAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'created_at' },
      render: (row) => (
        <span className="whitespace-nowrap" title={formatDate(row.created_at)}>
          {formatDate(row.created_at)}
        </span>
      ),
    },
    {
      key: 'title',
      label: t('task.field.title'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'title' },
      render: (row) => (
        <span
          title={row.title ?? ''}
          className="block max-w-xs overflow-x-auto whitespace-nowrap text-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {row.title}
        </span>
      ),
    },
    {
      key: 'description',
      label: t('task.field.description'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'description' },
      render: (row) => (
        <span
          title={row.description ?? ''}
          className="block max-w-xs overflow-x-auto whitespace-nowrap text-muted-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {row.description ?? '—'}
        </span>
      ),
    },
    {
      key: 'status',
      label: t('task.field.status'),
      sortable: true,
      filter: {
        type: 'select',
        key: 'status',
        options: [
          { value: TASK_STATUS.RED, label: t('task.status.red') },
          { value: TASK_STATUS.YELLOW, label: t('task.status.yellow') },
          { value: TASK_STATUS.GREEN, label: t('task.status.green') },
        ],
      },
      render: (row) => {
        const st = row.status ?? 'yellow';
        return <StatusBadge status={st} label={t(`task.status.${st}`)} />;
      },
    },
    {
      key: 'is_active',
      label: t('task.field.isActive'),
      sortable: true,
      render: (row) => {
        const active = row.is_active ?? true;
        const label = active ? t('common.active') : t('common.inactive');
        return (
          <span
            role="img"
            title={label}
            aria-label={label}
            className="flex w-full items-center justify-center"
          >
            <Icon
              name={active ? 'check' : 'close'}
              size={14}
              className={active ? 'text-success' : 'text-danger'}
            />
          </span>
        );
      },
    },
  ];

  const ignoredKeys = new Set(['page', 'size', 'ordering', 'search', 'is_active']);
  const activeFilterCount = Object.entries(params).filter(
    ([k, v]) => !ignoredKeys.has(k) && v !== undefined && v !== '',
  ).length;

  const rows = data?.results ?? [];
  const count = data?.count ?? 0;
  const page = data?.page ?? params.page ?? 1;
  const size = data?.size ?? params.size ?? 10;
  const last = data?.last ?? 1;
  const from = count === 0 ? 0 : (page - 1) * size + 1;
  const to = Math.min(count, page * size);
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id ?? ''));
  const isActiveView = params.is_active !== false;
  const idFilterActive = Boolean(params.id);

  const handleToggleIdFilter = () => {
    if (idFilterActive) {
      onParamsChange({ id: undefined, page: 1 });
      return;
    }
    if (selectedIds.size > 0) {
      onParamsChange({ id: Array.from(selectedIds).join(','), page: 1 });
    }
  };

  return (
    <>
      <TableHeader
        search={params.search ?? ''}
        onSearchChange={(value) => onParamsChange({ search: value, page: 1 })}
        searchPlaceholder={t('common.search')}
        isActive={isActiveView}
        onIsActiveChange={(nextActive) => onParamsChange({ is_active: nextActive, page: 1 })}
        activeFilterCount={activeFilterCount}
        onClearFilters={() => {
          setSelectedIds(new Set());
          onClearFilters();
        }}
        selectedCount={selectedIds.size}
        idFilterActive={idFilterActive}
        onToggleIdFilter={handleToggleIdFilter}
        isLoading={isLoading}
        isExporting={isExporting}
        onRefresh={onRefresh}
        onCreate={onCreate}
        onExport={(payload) => onExport(payload, Array.from(selectedIds))}
      />

      {isLoading && !data ? (
        <Loading label={t('common.loading')} />
      ) : (
        <DataTable>
          <TableThead
            columns={columns}
            ordering={params.ordering}
            onSort={toggleSort}
            filterValues={params}
            onFilterApply={(patch) => onParamsChange({ ...patch, page: 1 })}
            actionsLabel={t('common.actions')}
            selectable
            allSelected={allSelected}
            hasRows={rows.length > 0}
            onToggleAll={(checked) => {
              setSelectedIds(checked ? new Set(rows.map((r) => r.id ?? '')) : new Set());
            }}
          />
          <TableTbody
            rows={rows}
            columns={columns}
            getRowKey={(row) => row.id ?? ''}
            emptyText={t('common.noData')}
            selectable
            selectedIds={selectedIds}
            onToggleRow={(id, checked) => {
              setSelectedIds((prev) => {
                const next = new Set(prev);
                if (checked) next.add(id);
                else next.delete(id);
                return next;
              });
            }}
            renderActions={(row) => (
              <CrudActionButtons
                isActive={row.is_active ?? true}
                onDetail={() => onDetail(row)}
                onEdit={() => onEdit(row)}
                onDelete={() => onDelete(row)}
                onRestore={() => onRestore(row)}
                detailLabel={t('common.detail')}
                editLabel={t('common.edit')}
                deleteLabel={t('common.delete')}
                restoreLabel={t('common.restore')}
              />
            )}
          />
        </DataTable>
      )}

      <TableFooter
        count={count}
        page={page}
        size={size}
        last={last}
        onPageChange={(nextPage) => onParamsChange({ page: nextPage })}
        onSizeChange={(nextSize) => onParamsChange({ size: nextSize, page: 1 })}
        showingText={`${from}-${to} de ${count}`}
        sizeLabel={t('pagination.size')}
        prevLabel={t('pagination.prev')}
        nextLabel={t('pagination.next')}
      />
    </>
  );
}
