import { ArrowDown, ArrowUp } from 'lucide-react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { OrderDir } from '../../utl/hks/useCrudTable.ts';
import { IconButton } from '../uix/icon.tsx';
import type { ColumnDef } from './table.tsx';
import { TableFilterPopover } from './table-filter-popover.tsx';

export interface TableTheadProps<TRow> {
  columns: ColumnDef<TRow>[];
  orderBy: string;
  orderDir: OrderDir;
  onSort: (columnKey: string) => void;
  columnFilters: Record<string, string>;
  onFilterChange: (key: string, value: string) => void;
  allSelected: boolean;
  onToggleSelectAll: () => void;
  hasRows: boolean;
}

export const TableThead = <TRow,>({
  columns,
  orderBy,
  orderDir,
  onSort,
  columnFilters,
  onFilterChange,
  allSelected,
  onToggleSelectAll,
  hasRows,
}: TableTheadProps<TRow>) => {
  const { t } = useI18n();
  return (
    <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-zinc-800 shadow-[0_1px_0_0_var(--color-border)]">
      <tr className="border-b border-slate-200 dark:border-zinc-700 h-[26px]">
        <th className="w-10 px-2 py-0 text-center border-r border-slate-200 dark:border-zinc-700 h-[26px]">
          <label className="flex items-center justify-center h-full">
            <input
              type="checkbox"
              checked={allSelected && hasRows}
              disabled={!hasRows}
              onChange={onToggleSelectAll}
              aria-label={t('table.selectAll')}
              className="h-3.5 w-3.5 rounded border border-input bg-background accent-primary cursor-pointer"
            />
          </label>
        </th>

        <th className="w-20 px-2 py-0 text-center text-xs font-medium text-muted-foreground whitespace-nowrap border-r border-slate-200 dark:border-zinc-700 h-[26px]">
          {t('common.actions')}
        </th>

        {columns.map((col, idx) => {
          const isSorted = orderBy === col.key;
          const sortIcon = isSorted && orderDir === 'desc' ? ArrowDown : ArrowUp;
          const alignClass =
            col.align === 'right'
              ? 'text-right justify-end'
              : col.align === 'center'
                ? 'text-center justify-center'
                : 'text-left justify-start';
          const isLast = idx === columns.length - 1;

          return (
            <th
              key={col.key}
              className={`group/th px-2 py-0 text-xs font-medium text-muted-foreground whitespace-nowrap border-slate-200 dark:border-zinc-700 h-[26px] ${
                isLast ? '' : 'border-r'
              }`}
            >
              <div className={`flex items-center gap-1.5 h-full ${alignClass}`}>
                {col.sortable ? (
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className="select-none bg-transparent border-0 p-0 text-left cursor-pointer hover:text-foreground"
                  >
                    {col.header}
                  </button>
                ) : (
                  <span>{col.header}</span>
                )}

                {col.sortable ? (
                  <IconButton
                    icon={sortIcon}
                    label={t('table.sortBy', { label: col.header })}
                    size={11}
                    onClick={() => onSort(col.key)}
                    className={`transition-opacity duration-150 ${
                      isSorted
                        ? 'opacity-100 text-primary!'
                        : 'opacity-0 group-hover/th:opacity-80 hover:opacity-100! focus-visible:opacity-100 text-muted-foreground!'
                    }`}
                  />
                ) : null}

                {col.filter ? (
                  <TableFilterPopover
                    columnHeader={col.header}
                    filter={col.filter}
                    values={columnFilters}
                    onChange={onFilterChange}
                  />
                ) : null}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
};
