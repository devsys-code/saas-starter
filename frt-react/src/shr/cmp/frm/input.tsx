import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field } from './field.tsx';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label?: string;
  hideLabel?: boolean;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  inputSize?: 'sm' | 'md';
  containerClassName?: string;
}

const SIZE_CLASSES: Record<NonNullable<InputProps['inputSize']>, string> = {
  sm: 'h-[25px] px-2 py-0 text-xs leading-none',
  md: 'h-[25px] px-2.5 py-0 text-xs leading-none',
};

const TONE_CLASSES: Record<NonNullable<InputProps['inputSize']>, string> = {
  sm: 'bg-white dark:bg-background',
  md: 'bg-slate-50 dark:bg-secondary',
};

export const Input = ({
  label,
  hideLabel = false,
  error,
  hint,
  leftIcon,
  rightIcon,
  inputSize = 'sm',
  required,
  containerClassName = '',
  className = '',
  ...rest
}: InputProps) => {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  return (
    <Field
      id={id}
      label={label}
      hideLabel={hideLabel}
      required={required}
      error={error}
      hint={hint}
      errorId={errorId}
      hintId={hintId}
      className={containerClassName}
    >
      <div className="relative flex items-center">
        {leftIcon ? (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-muted-foreground">
            {leftIcon}
          </span>
        ) : null}

        <input
          id={id}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-md border text-foreground placeholder:text-muted
            focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:border-primary
            disabled:cursor-not-allowed disabled:opacity-50 transition-colors
            ${SIZE_CLASSES[inputSize]} ${TONE_CLASSES[inputSize]}
            ${leftIcon ? 'pl-8' : ''} ${rightIcon ? 'pr-8' : ''}
            ${error ? 'border-danger focus-visible:ring-danger' : 'border-input'}
            ${className}`.trim()}
          {...rest}
        />

        {rightIcon ? (
          <span className="absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted-foreground">
            {rightIcon}
          </span>
        ) : null}
      </div>
    </Field>
  );
};
