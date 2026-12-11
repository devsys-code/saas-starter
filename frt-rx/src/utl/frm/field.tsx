import type { ReactNode } from 'react';

export interface FieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function Field({ label, htmlFor, required = false, error, hint, children }: FieldProps) {
  return (
    <div className="flex w-full flex-col gap-0.5">
      <label htmlFor={htmlFor} className="block text-[11px] font-medium leading-tight text-muted-foreground">
        {label}
        {required && <span className="ml-0.5 text-danger" aria-hidden="true">*</span>}
      </label>
      {children}
      {hint && !error ? <p className="text-[11px] text-muted">{hint}</p> : null}
      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
