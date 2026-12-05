import type { ReactNode } from 'react';

export interface FieldProps {
  id: string;
  label?: string;
  hideLabel?: boolean;
  required?: boolean;
  error?: string;
  hint?: string;
  errorId?: string;
  hintId?: string;
  children: ReactNode;
  className?: string;
}

export const Field = ({
  id,
  label,
  hideLabel = false,
  required = false,
  error,
  hint,
  errorId,
  hintId,
  children,
  className = '',
}: FieldProps) => {
  return (
    <div className={`flex w-full flex-col gap-0.5 ${className}`.trim()}>
      {label ? (
        <label
          htmlFor={id}
          className={
            hideLabel
              ? 'sr-only'
              : 'block text-[11px] leading-tight font-medium text-muted-foreground'
          }
        >
          {label}
          {required && !hideLabel ? <span className="ml-0.5 text-danger" aria-hidden="true">*</span> : null}
        </label>
      ) : null}
      {children}
      {hint && !error ? (
        <p id={hintId} className="text-[11px] text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
};
