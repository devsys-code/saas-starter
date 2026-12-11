import type { ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`rounded-xl border border-border bg-card text-card-foreground shadow-md transition-colors dark:shadow-xl dark:shadow-black/50 ${className}`.trim()}
    >
      {children}
    </div>
  );
}
