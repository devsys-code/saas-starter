import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '../uix/icon.tsx';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  options: ReadonlyArray<SelectOption>;
  value?: string | number;
  onChange?: (event: { target: { value: string } }) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  'aria-label'?: string;
  className?: string;
}

interface Placement {
  openUp: boolean;
  style: CSSProperties;
}

function computePlacement(el: HTMLElement | null): Placement {
  if (!el || typeof window === 'undefined') {
    return { openUp: false, style: {} };
  }
  const rect = el.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
  const maxHeight = Math.max(96, Math.min(192, (openUp ? spaceAbove : spaceBelow) - 12));
  return {
    openUp,
    style: {
      position: 'fixed',
      left: rect.left,
      minWidth: rect.width,
      width: 'max-content',
      maxHeight,
      zIndex: 9999,
      ...(openUp ? { bottom: window.innerHeight - rect.top } : { top: rect.bottom }),
    },
  };
}

export function Select({
  id,
  options,
  value = '',
  onChange,
  placeholder,
  disabled = false,
  hasError = false,
  'aria-label': ariaLabel,
  className = '',
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<Placement>({ openUp: false, style: {} });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;

  useEffect(() => {
    if (!isOpen) return;
    const update = () => setPlacement(computePlacement(triggerRef.current));
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!dropdownRef.current || !dropdownRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    document.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
      document.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  const strValue = String(value ?? '');
  const selectedOption = options.find((opt) => opt.value === strValue) ?? null;
  const displayLabel = selectedOption ? selectedOption.label : placeholder ?? 'Seleccionar...';

  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen) {
      setPlacement(computePlacement(triggerRef.current));
    }
    setIsOpen((prev) => !prev);
  };

  const handleSelect = (optValue: string) => {
    onChange?.({ target: { value: optValue } });
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        aria-invalid={hasError ? true : undefined}
        disabled={disabled}
        onClick={handleToggle}
        className={`flex h-6.25 w-full cursor-pointer items-center justify-between gap-1 rounded border bg-white px-2 text-left text-xs leading-none transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-background ${
          isOpen
            ? `border-primary ring-1 ring-primary ${placement.openUp ? 'rounded-t-none' : 'rounded-b-none'}`
            : hasError
              ? 'border-danger'
              : 'border-input hover:border-muted'
        } ${selectedOption ? 'text-foreground' : 'text-muted'} ${className}`.trim()}
      >
        <span className="truncate">{displayLabel}</span>
        <Icon
          name={isOpen ? 'chevronUp' : 'chevronDown'}
          size={13}
          className={isOpen ? 'text-primary' : 'text-muted-foreground'}
        />
      </button>

      {isOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={dropdownRef}
              style={placement.style}
              className={`table-scroll overflow-y-auto border border-primary bg-popover shadow-lg ${
                placement.openUp ? 'rounded-t border-b-0' : 'rounded-b border-t-0'
              }`}
            >
              <ul id={listboxId} role="listbox" className="py-0.5">
                {placeholder !== undefined ? (
                  <li role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={strValue === ''}
                      onClick={() => handleSelect('')}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs text-muted transition-colors hover:bg-primary/10 hover:text-primary focus:outline-none"
                    >
                      <span className="truncate">{placeholder}</span>
                      {strValue === '' ? <Icon name="check" size={13} className="text-primary" /> : null}
                    </button>
                  </li>
                ) : null}
                {options.map((opt) => {
                  const isSelected = opt.value === strValue;
                  return (
                    <li key={opt.value} role="presentation">
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(opt.value)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors focus:outline-none ${
                          isSelected
                            ? 'font-medium text-primary hover:bg-primary/10'
                            : 'text-foreground hover:bg-primary/10 hover:text-primary'
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected ? <Icon name="check" size={13} className="text-primary" /> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
