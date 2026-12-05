import { Calendar, X } from 'lucide-react';
import { useId, type InputHTMLAttributes } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { Icon } from '../uix/icon.tsx';
import { Field } from './field.tsx';

export interface DateInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type' | 'value' | 'onChange'> {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  clearable?: boolean;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const DateInput = ({
  label,
  value,
  onChange,
  clearable = false,
  error,
  hint,
  required,
  disabled,
  containerClassName = '',
  className = '',
  ...rest
}: DateInputProps) => {
  const { t } = useI18n();
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <Field
      id={id}
      label={label}
      required={required}
      error={error}
      hint={hint}
      errorId={errorId}
      hintId={hintId}
      className={containerClassName}
    >
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-muted-foreground">
          <Icon icon={Calendar} size={13} />
        </span>

        <input
          id={id}
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-[25px] w-full rounded-md border bg-white dark:bg-background pl-7 pr-2 py-0 text-xs leading-none
            ${value ? 'text-foreground' : 'text-muted'}
            focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary
            disabled:cursor-not-allowed disabled:opacity-50 transition-colors
            [&::-webkit-datetime-edit]:py-0 [&::-webkit-datetime-edit]:inline-flex [&::-webkit-datetime-edit]:items-center
            [&::-webkit-calendar-picker-indicator]:cursor-pointer
            [&::-webkit-calendar-picker-indicator]:opacity-60
            hover:[&::-webkit-calendar-picker-indicator]:opacity-100
            dark:[&::-webkit-calendar-picker-indicator]:invert
            ${error ? 'border-danger focus-visible:ring-danger' : 'border-input'}
            ${className}`.trim()}
          {...rest}
        />

        {clearable && value && !disabled ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={label ? `${t('common.clear')} ${label}` : t('common.clear')}
            className="absolute inset-y-0 right-7 flex items-center px-1 text-muted-foreground hover:text-foreground focus-visible:outline-none cursor-pointer"
          >
            <Icon icon={X} size={12} />
          </button>
        ) : null}
      </div>
    </Field>
  );
};
