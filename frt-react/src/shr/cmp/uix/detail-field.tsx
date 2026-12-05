import type { ReactNode } from 'react';

export interface DetailFieldProps {
  label: string;
  value?: ReactNode;
  mono?: boolean;
  fullWidth?: boolean;
}

export const DetailField = ({
  label,
  value,
  mono = false,
  fullWidth = false,
}: DetailFieldProps) => {
  const displayValue =
    value === null || value === undefined || value === '' ? (
      <span className="text-muted-foreground">—</span>
    ) : (
      value
    );

  return (
    <div className={fullWidth ? 'sm:col-span-2' : ''}>
      <dt className="text-[11px] font-medium text-muted-foreground">{label}</dt>
      <dd
        className={`mt-0.5 text-xs text-foreground break-words ${
          mono ? 'font-mono text-[11px]' : ''
        }`}
      >
        {displayValue}
      </dd>
    </div>
  );
};
