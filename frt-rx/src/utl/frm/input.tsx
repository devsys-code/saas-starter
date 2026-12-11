import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function Input({ hasError = false, className = '', ...rest }: InputProps) {
  return (
    <input
      className={`h-[25px] w-full rounded-md border bg-white px-2 py-0 text-xs leading-none text-foreground placeholder:text-muted transition-colors focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background ${
        hasError ? 'border-danger focus-visible:ring-danger' : 'border-input'
      } ${className}`.trim()}
      {...rest}
    />
  );
}
