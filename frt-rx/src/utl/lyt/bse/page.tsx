import type { ReactNode } from 'react';
import { BseHeader } from './header.tsx';
import { BseMain } from './main.tsx';

export function BsePageLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <BseHeader />
      <BseMain>{children}</BseMain>
    </div>
  );
}
