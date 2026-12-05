import type { ReactNode } from 'react';

export interface CardProps {
  children: ReactNode;
  className?: string;
}

export const Card = ({ children, className = '' }: CardProps) => {
  return (
    <div
      className={`rounded-xl border border-border bg-card text-card-foreground shadow-md dark:shadow-xl dark:shadow-black/50 transition-colors ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({
  title,
  description,
  actions,
  className = '',
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={`flex items-center justify-between gap-3 border-b border-border bg-secondary/40 px-6 py-4 ${className}`.trim()}
    >
      <div className="min-w-0">
        <h2 className="truncate text-base font-semibold leading-tight tracking-tight text-foreground">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 truncate text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-1.5">{actions}</div> : null}
    </div>
  );
};

export const CardContent = ({ children, className = '' }: CardProps) => {
  return <div className={`p-6 ${className}`.trim()}>{children}</div>;
};
