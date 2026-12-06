import type { ReactNode } from 'react';
import { BaseHeader } from './header.tsx';

export const BasePageLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-foreground">
      <BaseHeader />
      <main className="flex-1 flex items-center justify-center p-4 pb-12">
        {children}
      </main>
    </div>
  );
};
