import type { ReactNode } from 'react';

export function DataTable({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-0 flex-1 overflow-auto table-scroll">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  );
}
