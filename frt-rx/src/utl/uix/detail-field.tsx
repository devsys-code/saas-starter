import type { ReactNode } from 'react';

export interface DetailFieldProps {
  label: string;
  children: ReactNode;
  mono?: boolean;
  className?: string;
}

export function DetailField({ label, children, mono = false, className = '' }: DetailFieldProps) {
  return (
    <div className={className}>
      <dt className="text-2xs font-medium text-muted-foreground">{label}</dt>
      <dd className={`mt-0.5 text-xs text-foreground break-words ${mono ? 'font-mono text-2xs' : ''}`}>
        {children}
      </dd>
    </div>
  );
}
