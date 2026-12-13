import { useEffect, useRef, useState } from 'react';
import type { ExportPayload } from '../../../cor/export.ts';
import type { PaginatedResponse } from '../../../cor/http.ts';
import { useI18n } from '../../../cor/i18n-context.ts';
import { computePagination, selectionFilterSignature } from '../../../utl/fnc/crud-params.ts';
import { CrudActionButtons } from '../../../utl/tbl/crud-action-buttons.tsx';
import { TableFooter } from '../../../utl/tbl/table-footer.tsx';
import { TableHeader } from '../../../utl/tbl/table-header.tsx';
import { TableTbody } from '../../../utl/tbl/table-tbody.tsx';
import { TableThead, type TableColumn } from '../../../utl/tbl/table-thead.tsx';
import { DataTable } from '../../../utl/tbl/table.tsx';
import { Badge, type BadgeVariant } from '../../../utl/uix/badge.tsx';
import { Icon } from '../../../utl/uix/icon.tsx';
import { Loading } from '../../../utl/uix/loading.tsx';
import { USER_ROLE, type User, type UserFilter, type UserRole } from './usr.type.ts';

const ROLE_VARIANT: Record<UserRole, BadgeVariant> = {
  tenant: 'primary',
  admin: 'warning',
  member: 'success',
  viewer: 'neutral',
};

export interface UserListProps {
  data: PaginatedResponse<User> | undefined;
  isLoading: boolean;
  isExporting: boolean;
  params: UserFilter;
  selectionResetTick?: number;
  onParamsChange: (patch: Partial<UserFilter>) => void;
  onClearFilters: () => void;
  onRefresh: () => void;
  onCreate: () => void;
  onExport: (payload: ExportPayload, selectedIds: string[]) => void;
  onDetail: (user: User) => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
  onRestore: (user: User) => void;
}

export function UserList({
  data,
  isLoading,
  isExporting,
  params,
  selectionResetTick = 0,
  onParamsChange,
  onClearFilters,
  onRefresh,
  onCreate,
  onExport,
  onDetail,
  onEdit,
  onDelete,
  onRestore,
}: UserListProps) {
  const { t, formatDate } = useI18n();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const isActiveView = params.is_active !== false;
  const filterSig = selectionFilterSignature(params);
  const prevSigRef = useRef(filterSig);
  const prevTickRef = useRef(selectionResetTick);

  useEffect(() => {
    if (prevSigRef.current !== filterSig || prevTickRef.current !== selectionResetTick) {
      prevSigRef.current = filterSig;
      prevTickRef.current = selectionResetTick;
      setSelectedIds(new Set());
    }
  }, [filterSig, selectionResetTick]);

  const toggleSort = (field: string) => {
    const next = params.ordering === field ? `-${field}` : field;
    onParamsChange({ ordering: next, page: 1 });
  };

  const columns: TableColumn<User>[] = [
    {
      key: 'id',
      label: 'ID',
      sortable: true,
      render: (row) => (
        <span className="whitespace-nowrap font-mono text-2xs text-foreground" title={row.id ?? ''}>
          {row.id ?? '—'}
        </span>
      ),
    },
    {
      key: 'created_at',
      label: t('user.field.createdAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'created_at' },
      render: (row) => (
        <span className="whitespace-nowrap" title={formatDate(row.created_at)}>
          {formatDate(row.created_at)}
        </span>
      ),
    },
    {
      key: 'updated_at',
      label: t('user.field.updatedAt'),
      sortable: true,
      filter: { type: 'date', keyPrefix: 'updated_at' },
      render: (row) => (
        <span className="whitespace-nowrap" title={formatDate(row.updated_at)}>
          {formatDate(row.updated_at)}
        </span>
      ),
    },
    ...(!isActiveView
      ? [
          {
            key: 'deleted_at',
            label: t('user.field.deletedAt'),
            sortable: true,
            filter: { type: 'date', keyPrefix: 'deleted_at' } as const,
            render: (row: User) => (
              <span className="whitespace-nowrap" title={formatDate(row.deleted_at)}>
                {formatDate(row.deleted_at)}
              </span>
            ),
          },
        ]
      : []),
    {
      key: 'email',
      label: t('user.field.email'),
      sortable: true,
      filter: { type: 'text', keyPrefix: 'email' },
      render: (row) => (
        <span
          title={row.email ?? ''}
          className="block max-w-xs overflow-x-auto whitespace-nowrap text-foreground [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {row.email}
        </span>
      ),
    },
    {
      key: 'role',
      label: t('user.field.role'),
      sortable: true,
      filter: {
        type: 'select',
        key: 'role',
        options: [
          { value: USER_ROLE.TENANT, label: t('user.role.tenant') },
          { value: USER_ROLE.ADMIN, label: t('user.role.admin') },
          { value: USER_ROLE.MEMBER, label: t('user.role.member') },
          { value: USER_ROLE.VIEWER, label: t('user.role.viewer') },
        ],
      },
      render: (row) => {
        const role = row.role ?? 'member';
        return <Badge variant={ROLE_VARIANT[role]}>{t(`user.role.${role}`)}</Badge>;
      },
    },
    {
      key: 'is_active',
      label: t('user.field.isActive'),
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
  const { page, size, last, from, to } = computePagination(
    count,
    params.page ?? 1,
    params.size ?? 10,
    data?.last,
  );
  const allSelected = rows.length > 0 && rows.every((r) => selectedIds.has(r.id ?? ''));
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
        showingText={t('pagination.range', { from, to, total: count })}
        sizeLabel={t('pagination.size')}
        prevLabel={t('pagination.prev')}
        nextLabel={t('pagination.next')}
      />
    </>
  );
}
