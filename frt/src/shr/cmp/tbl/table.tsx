import type { ReactNode } from 'react';

export type ColumnFilterConfig =
  | { type: 'text'; keyPrefix: string; placeholder?: string }
  | { type: 'exact'; key: string; placeholder?: string }
  | { type: 'select'; key: string; options: { value: string; label: string }[] }
  | { type: 'date'; keyPrefix: string }
  | { type: 'numberRange'; minKey: string; maxKey: string };

export interface ColumnDef<TRow> {
  key: string;
  header: string;
  sortable?: boolean;
  filter?: ColumnFilterConfig;
  align?: 'left' | 'right' | 'center';
  render: (row: TRow) => ReactNode;
  csvAccessor?: (row: TRow) => string | number | boolean | null | undefined;
}

export const DataTable = ({ children }: { children: ReactNode }) => {
  return (
    <div className="relative w-full min-w-0 flex-1 overflow-x-auto overflow-y-auto table-scroll">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  );
};
