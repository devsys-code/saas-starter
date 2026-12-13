import type { ReactNode } from 'react';

export function BseMain({ children }: { children: ReactNode }) {
  return (
    <main className="global-scroll flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto p-4">
      <div className="w-full max-w-sm">{children}</div>
    </main>
  );
}
