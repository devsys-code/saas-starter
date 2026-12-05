import { useId, type InputHTMLAttributes } from 'react';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> {
  label?: string;
}

export const Checkbox = ({ label, className = '', ...rest }: CheckboxProps) => {
  const id = useId();

  return (
    <label
      htmlFor={id}
      className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-foreground select-none"
    >
      <input
        id={id}
        type="checkbox"
        className={`h-3.5 w-3.5 rounded border border-input accent-primary focus-visible:outline-2 focus-visible:outline-ring ${className}`}
        {...rest}
      />
      {label ? <span>{label}</span> : null}
    </label>
  );
};
