import type { ReactNode } from 'react';

export interface MetadataBoxProps {
  children: ReactNode;
}

export function MetadataBox({ children }: MetadataBoxProps) {
  return (
    <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-2.5 rounded-md border border-border bg-surface/60 p-3 sm:grid-cols-2">
      {children}
    </dl>
  );
}
