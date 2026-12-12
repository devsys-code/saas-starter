import type { ReactNode } from 'react';
import { useI18n } from '../../cor/i18n-context.ts';
import { ROW_CHECKBOX_CLASS } from '../ui/classes.ts';
import type { TableColumn } from './table-thead.tsx';

export interface TableTbodyProps<T> {
  rows: T[];
  columns: TableColumn<T>[];
  getRowKey: (row: T) => string;
  emptyText: string;
  renderActions?: (row: T) => ReactNode;
  selectable?: boolean;
  selectedIds?: Set<string>;
  onToggleRow?: (id: string, checked: boolean) => void;
}

export function TableTbody<T>({
  rows,
  columns,
  getRowKey,
  emptyText,
  renderActions,
  selectable = false,
  selectedIds,
  onToggleRow,
}: TableTbodyProps<T>) {
  const { t } = useI18n();
  const colSpan = columns.length + (renderActions ? 1 : 0) + (selectable ? 1 : 0);

  if (rows.length === 0) {
    return (
      <tbody>
        <tr>
          <td colSpan={colSpan} className="px-4 py-12 text-center text-xs text-muted-foreground">
            {emptyText}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody>
      {rows.map((row) => {
        const rowId = getRowKey(row);
        const isSelected = selectedIds?.has(rowId) ?? false;
        return (
          <tr
            key={rowId}
            className={`h-6.5 border-b border-border transition-colors ${
              isSelected ? 'bg-primary/5 hover:bg-accent' : 'hover:bg-accent'
            }`}
          >
            {selectable && (
              <td className="h-6.5 w-10 border-r border-border px-2 py-0 text-center">
                <input
                  type="checkbox"
                  aria-label={t('table.selectRow')}
                  checked={isSelected}
                  onChange={(e) => onToggleRow?.(rowId, e.target.checked)}
                  className={ROW_CHECKBOX_CLASS}
                />
              </td>
            )}
            {renderActions && (
              <td className="h-6.5 w-20 whitespace-nowrap border-r border-border px-2 py-0 text-center align-middle">
                {renderActions(row)}
              </td>
            )}
            {columns.map((col, idx) => (
              <td
                key={col.key}
                className={`h-6.5 px-2 py-0 align-middle ${idx < columns.length - 1 ? 'border-r border-border' : ''} ${col.className ?? ''}`}
              >
                {col.render(row)}
              </td>
            ))}
          </tr>
        );
      })}
    </tbody>
  );
}
