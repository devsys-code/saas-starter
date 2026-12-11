import type { ReactNode } from 'react';
import { Icon } from '../uix/icon.tsx';
import { TableFilterPopover, type ColumnFilterConfig } from './table-filter-popover.tsx';

export interface TableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  filter?: ColumnFilterConfig;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface TableTheadProps<T> {
  columns: TableColumn<T>[];
  ordering?: string;
  onSort?: (field: string) => void;
  filterValues?: Record<string, string | number | boolean | undefined>;
  onFilterApply?: (patch: Record<string, string | undefined>) => void;
  actionsLabel?: string;
  selectable?: boolean;
  allSelected?: boolean;
  hasRows?: boolean;
  onToggleAll?: (checked: boolean) => void;
}

export function TableThead<T>({
  columns,
  ordering,
  onSort,
  filterValues = {},
  onFilterApply,
  actionsLabel,
  selectable = false,
  allSelected = false,
  hasRows = true,
  onToggleAll,
}: TableTheadProps<T>) {
  return (
    <thead className="sticky top-0 z-10 bg-slate-100 text-xs font-medium text-muted-foreground shadow-[0_1px_0_0_var(--color-border)] dark:bg-zinc-800">
      <tr className="h-[26px] border-b border-slate-200 dark:border-zinc-700">
        {selectable && (
          <th scope="col" className="h-[26px] w-10 border-r border-slate-200 px-2 py-0 text-center dark:border-zinc-700">
            <input
              type="checkbox"
              aria-label="Seleccionar todos"
              checked={allSelected && hasRows}
              disabled={!hasRows}
              onChange={(e) => onToggleAll?.(e.target.checked)}
              className="size-3.5 cursor-pointer rounded border border-input bg-background accent-primary"
            />
          </th>
        )}
        {actionsLabel && (
          <th scope="col" className="h-[26px] w-20 whitespace-nowrap border-r border-slate-200 px-2 py-0 text-center dark:border-zinc-700">
            {actionsLabel}
          </th>
        )}
        {columns.map((col, idx) => {
          const isAsc = ordering === col.key;
          const isDesc = ordering === `-${col.key}`;
          const isSorted = isAsc || isDesc;
          const isLast = idx === columns.length - 1;
          return (
            <th
              key={col.key}
              scope="col"
              className={`group/th h-[26px] whitespace-nowrap border-slate-200 px-2 py-0 dark:border-zinc-700 ${isLast ? '' : 'border-r'} ${col.className ?? ''}`}
            >
              <div className="flex items-center gap-1.5">
                {col.sortable && onSort ? (
                  <button
                    type="button"
                    onClick={() => onSort(col.key)}
                    className="inline-flex items-center gap-1 hover:text-foreground"
                  >
                    <span>{col.label}</span>
                    <Icon
                      name={isSorted ? (isDesc ? 'arrowDown' : 'arrowUp') : 'sort'}
                      size={11}
                      className={`transition-opacity ${
                        isSorted
                          ? 'text-primary opacity-100'
                          : 'text-muted opacity-0 group-hover/th:opacity-100'
                      }`}
                    />
                  </button>
                ) : (
                  <span>{col.label}</span>
                )}

                {col.filter && onFilterApply && (
                  <TableFilterPopover
                    columnLabel={col.label}
                    filter={col.filter}
                    values={filterValues}
                    onApply={onFilterApply}
                  />
                )}
              </div>
            </th>
          );
        })}
      </tr>
    </thead>
  );
}
