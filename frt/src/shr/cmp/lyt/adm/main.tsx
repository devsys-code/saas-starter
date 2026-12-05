import type { ReactNode } from 'react';

export const AdminMain = ({ children }: { children: ReactNode }) => {
  return (
    <main className="flex-1 min-w-0 min-h-0 flex flex-col overflow-y-auto p-1.5 sm:p-2 global-scroll">
      <div className="flex-1 min-w-0 min-h-0 flex flex-col">{children}</div>
    </main>
  );
};
