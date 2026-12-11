import type { InputHTMLAttributes } from 'react';
import { Icon } from '../uix/icon.tsx';

export interface DateInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  hasError?: boolean;
  onClear?: () => void;
}

export function DateInput({
  hasError = false,
  value,
  disabled,
  onClear,
  className = '',
  ...rest
}: DateInputProps) {
  return (
    <div className="relative flex items-center">
      <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-muted-foreground">
        <Icon name="calendar" size={13} />
      </span>
      <input
        type="date"
        value={value}
        disabled={disabled}
        className={`h-[25px] w-full rounded-md border bg-white py-0 pl-7 pr-2 text-xs leading-none transition-colors focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100 dark:[&::-webkit-calendar-picker-indicator]:invert [&::-webkit-datetime-edit]:inline-flex [&::-webkit-datetime-edit]:items-center [&::-webkit-datetime-edit]:py-0 ${
          value ? 'text-foreground' : 'text-muted'
        } ${hasError ? 'border-danger focus-visible:ring-danger' : 'border-input'} ${className}`.trim()}
        {...rest}
      />
      {onClear && value && !disabled ? (
        <button
          type="button"
          onClick={onClear}
          aria-label="Limpiar fecha"
          className="absolute inset-y-0 right-7 flex cursor-pointer items-center px-1 text-muted-foreground hover:text-foreground focus-visible:outline-none"
        >
          <Icon name="close" size={12} />
        </button>
      ) : null}
    </div>
  );
}
