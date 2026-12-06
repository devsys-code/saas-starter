import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { useClickOutside } from '../../utl/hks/useClickOutside.ts';
import { useDropdownPosition } from '../../utl/hks/useDropdownPosition.ts';
import { Field } from './field.tsx';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  label?: string;
  options: ReadonlyArray<SelectOption>;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  hint?: string;
  containerClassName?: string;
  className?: string;
}

export const Select = ({
  label,
  options,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
  containerClassName = '',
  className = '',
}: SelectProps) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const triggerId = useId();
  const listboxId = useId();
  const errorId = `${triggerId}-error`;
  const hintId = `${triggerId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);
  const { openUp, style: dropdownStyle } = useDropdownPosition(triggerRef, isOpen);

  const selectedOption = options.find((opt) => opt.value === value) ?? null;
  const displayLabel = selectedOption ? selectedOption.label : placeholder ?? t('common.select');

  const handleSelect = (optValue: string) => {
    onChange(optValue);
    setIsOpen(false);
  };

  return (
    <Field
      id={triggerId}
      label={label}
      required={required}
      error={error}
      hint={hint}
      errorId={errorId}
      hintId={hintId}
      className={containerClassName}
    >
      <div ref={containerRef} className="relative">
        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          aria-haspopup="listbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`flex h-[25px] w-full items-center justify-between gap-1 rounded border bg-white dark:bg-background px-2 text-left text-xs leading-none transition-colors focus:outline-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
            isOpen
              ? `border-primary ring-1 ring-primary ${openUp ? 'rounded-t-none' : 'rounded-b-none'}`
              : error
                ? 'border-danger'
                : 'border-input hover:border-muted'
          } ${selectedOption ? 'text-foreground' : 'text-muted'} ${className}`.trim()}
        >
          <span className="truncate">{displayLabel}</span>
          {isOpen ? (
            <ChevronUp size={13} className="shrink-0 text-primary" aria-hidden="true" />
          ) : (
            <ChevronDown size={13} className="shrink-0 text-muted-foreground" aria-hidden="true" />
          )}
        </button>

        {isOpen ? (
          <div
            style={dropdownStyle}
            className={`z-50 overflow-y-auto border border-primary bg-popover shadow-lg table-scroll ${
              openUp ? 'rounded-t border-b-0' : 'rounded-b border-t-0'
            }`}
          >
            <ul
              id={listboxId}
              role="listbox"
              aria-label={label ?? t('common.select')}
              className="py-0.5"
            >
              {options.map((opt) => {
                const isSelected = opt.value === value;
                return (
                  <li key={opt.value} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(opt.value)}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'font-medium text-primary hover:bg-primary/10'
                          : 'text-foreground hover:bg-primary/10 hover:text-primary'
                      }`}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected ? (
                        <Check size={13} className="shrink-0 text-primary" aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </div>
    </Field>
  );
};
