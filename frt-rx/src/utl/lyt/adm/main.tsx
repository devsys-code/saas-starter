import type { ReactNode } from 'react';

export function AppMain({ children }: { children: ReactNode }) {
  return (
    <main className="global-scroll flex min-h-0 flex-1 flex-col overflow-y-auto p-1.5 sm:p-2">
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </main>
  );
}
