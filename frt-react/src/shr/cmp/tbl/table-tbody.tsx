import type { ReactNode } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { LoadingSpinner } from '../uix/loading.tsx';
import type { ColumnDef } from './table.tsx';

export interface TableTbodyProps<TRow extends { id: string }> {
  rows: TRow[];
  columns: ColumnDef<TRow>[];
  isLoading: boolean;
  selectedIds: Set<string>;
  onToggleSelect: (id: string) => void;
  renderActions: (row: TRow) => ReactNode;
  emptyMessage?: string;
}

export const TableTbody = <TRow extends { id: string }>({
  rows,
  columns,
  isLoading,
  selectedIds,
  onToggleSelect,
  renderActions,
  emptyMessage,
}: TableTbodyProps<TRow>) => {
  const { t } = useI18n();
  const colSpan = columns.length + 2;

  if (isLoading && rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={colSpan} className="px-2 py-8 text-center text-xs text-muted">
            <div className="inline-flex items-center gap-2">
              <LoadingSpinner size={14} />
              <span>{t('table.loadingRows')}</span>
            </div>
          </td>
        </tr>
      </tbody>
    );
  }

  if (!isLoading && rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={colSpan} className="px-2 py-8 text-center text-sm text-muted">
            {emptyMessage ?? t('table.empty')}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row) => {
        const isSelected = selectedIds.has(row.id);
        const record = row as Record<string, unknown>;
        const isDeleted = Boolean(record.deleted_at) || record.is_active === false;

        return (
          <tr
            key={row.id}
            className={`border-b border-border transition-colors h-[26px] ${
              isDeleted
                ? 'bg-danger/10 text-muted'
                : isSelected
                  ? 'bg-primary/5 hover:bg-accent'
                  : 'hover:bg-accent'
            }`}
          >
            <td className="w-10 px-2 py-0 text-center border-r border-border h-[26px]">
              <label className="flex items-center justify-center h-full">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onToggleSelect(row.id)}
                  aria-label={t('table.selectRow', { id: row.id })}
                  className="h-3.5 w-3.5 rounded border border-input bg-background accent-primary cursor-pointer"
                />
              </label>
            </td>

            <td className="w-20 px-2 py-0 text-center border-r border-border align-middle whitespace-nowrap h-[26px]">
              <div className="flex items-center justify-center whitespace-nowrap">
                {renderActions(row)}
              </div>
            </td>

            {columns.map((col, idx) => {
              const alignClass =
                col.align === 'right'
                  ? 'text-right'
                  : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';
              const isLast = idx === columns.length - 1;
              return (
                <td
                  key={col.key}
                  className={`px-2 py-0 text-xs text-foreground border-border align-middle h-[26px] ${
                    isLast ? '' : 'border-r'
                  } ${alignClass}`}
                >
                  <div className="table-cell-scroll overflow-x-auto whitespace-nowrap max-w-[260px]">
                    {col.render(row)}
                  </div>
                </td>
              );
            })}
          </tr>
        );
      })}
    </tbody>
  );
};
