import type { ReactNode } from 'react';

export interface TitleProps {
  title: string;
  children?: ReactNode;
}

export function Title({ title, children }: TitleProps) {
  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-0.5">
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
          {title}
        </h1>
      </div>
      {children ? <div className="flex shrink-0 flex-wrap items-center gap-1.5">{children}</div> : null}
    </div>
  );
}
