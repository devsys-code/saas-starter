import type { InputHTMLAttributes } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export function Checkbox({ label, id, className = '', ...rest }: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={`inline-flex cursor-pointer select-none items-center gap-1.5 text-xs text-foreground ${className}`.trim()}
    >
      <input
        id={id}
        type="checkbox"
        className="h-3.5 w-3.5 rounded border border-input accent-primary focus-visible:outline-2 focus-visible:outline-ring"
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}
