import { ChevronDown, ChevronUp, Loader2, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { PaginatedResult } from '../../../cor/ser/http.ts';
import { useClickOutside } from '../../utl/hks/useClickOutside.ts';
import { useDropdownPosition } from '../../utl/hks/useDropdownPosition.ts';
import { useSearchSelect } from '../../utl/hks/useSearchSelect.ts';
import { Field } from './field.tsx';

export interface SelectFilterProps<T extends { id: string }> {
  label?: string;
  value: string | null | undefined;
  onChange: (value: string | null, item?: T) => void;
  fetchList: (
    params: { page: number; size: number; search?: string },
    signal?: AbortSignal,
  ) => Promise<PaginatedResult<T>>;
  fetchById?: (id: string, signal?: AbortSignal) => Promise<T>;
  getOptionLabel: (item: T) => string;
  getOptionDescription?: (item: T) => string | undefined;
  placeholder?: string;
  searchPlaceholder?: string;
  required?: boolean;
  disabled?: boolean;
  clearable?: boolean;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const SelectFilter = <T extends { id: string }>({
  label,
  value,
  onChange,
  fetchList,
  fetchById,
  getOptionLabel,
  getOptionDescription,
  placeholder,
  searchPlaceholder,
  required = false,
  disabled = false,
  clearable = false,
  error,
  hint,
  containerClassName = '',
}: SelectFilterProps<T>) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const triggerId = useId();
  const listboxId = useId();
  const errorId = `${triggerId}-error`;
  const hintId = `${triggerId}-hint`;
  const describedBy = error ? errorId : hint ? hintId : undefined;

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);
  const { openUp, style: dropdownStyle } = useDropdownPosition(anchorRef, isOpen);

  const {
    items,
    selectedItem,
    searchTerm,
    setSearchTerm,
    hasMore,
    loadMore,
    isLoading,
    error: fetchError,
  } = useSearchSelect({
    value,
    isOpen,
    fetchList,
    fetchById,
    enabled: !disabled,
  });

  const resolvedPlaceholder = placeholder ?? t('common.select');
  const displayLabel = selectedItem ? getOptionLabel(selectedItem) : value || resolvedPlaceholder;
  const activePlaceholder = selectedItem
    ? getOptionLabel(selectedItem)
    : searchPlaceholder ?? resolvedPlaceholder;

  const handleSelect = (item: T) => {
    onChange(item.id, item);
    setSearchTerm('');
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
        <div
          ref={anchorRef}
          className={`flex h-[25px] w-full items-center gap-1 rounded border bg-white dark:bg-background px-2 transition-colors ${
            isOpen
              ? `border-primary ring-1 ring-primary ${openUp ? 'rounded-t-none' : 'rounded-b-none'}`
              : error
                ? 'border-danger'
                : 'border-input hover:border-muted'
          } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
        >
          {isOpen ? (
            <input
              id={triggerId}
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listboxId}
              aria-haspopup="listbox"
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={activePlaceholder}
              autoFocus
              className="min-w-0 flex-1 bg-transparent text-xs leading-none text-foreground placeholder:text-muted focus:outline-none"
            />
          ) : (
            <button
              id={triggerId}
              type="button"
              role="combobox"
              aria-expanded="false"
              aria-controls={listboxId}
              aria-haspopup="listbox"
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              disabled={disabled}
              onClick={() => setIsOpen(true)}
              className={`min-w-0 flex-1 truncate bg-transparent text-left text-xs leading-none focus:outline-none cursor-pointer disabled:cursor-not-allowed ${
                selectedItem || value ? 'text-foreground' : 'text-muted'
              }`}
            >
              {displayLabel}
            </button>
          )}

          <div className="flex shrink-0 items-center gap-1">
            {clearable && value && !disabled ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(null);
                  setSearchTerm('');
                }}
                aria-label={label ? `${t('common.clear')} ${label}` : t('common.clear')}
                className="inline-flex items-center justify-center rounded text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none"
              >
                <X size={12} aria-hidden="true" />
              </button>
            ) : null}

            <button
              type="button"
              disabled={disabled}
              tabIndex={-1}
              aria-label={isOpen ? t('common.close') : t('common.select')}
              onClick={() => setIsOpen((prev) => !prev)}
              className={`inline-flex items-center justify-center rounded cursor-pointer focus:outline-none disabled:cursor-not-allowed ${
                isOpen ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {isOpen ? (
                <ChevronUp size={13} aria-hidden="true" />
              ) : (
                <ChevronDown size={13} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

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
              {fetchError ? (
                <li className="px-2.5 py-2 text-[11px] text-danger">{fetchError.message}</li>
              ) : null}

              {!fetchError && items.length === 0 && !isLoading ? (
                <li className="px-2.5 py-2 text-[11px] text-muted-foreground">
                  {t('common.noResults')}
                </li>
              ) : null}

              {items.map((item) => {
                const isSelected = item.id === value;
                const desc = getOptionDescription?.(item);
                return (
                  <li key={item.id} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(item)}
                      className={`flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left text-xs transition-colors cursor-pointer focus:outline-none ${
                        isSelected
                          ? 'bg-primary/10 font-medium text-primary'
                          : 'text-foreground hover:bg-accent'
                      }`}
                    >
                      <span className="truncate">{getOptionLabel(item)}</span>
                      {desc ? (
                        <span className="shrink-0 text-[10px] text-muted-foreground">{desc}</span>
                      ) : null}
                    </button>
                  </li>
                );
              })}

              {isLoading ? (
                <li className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-[11px] text-muted-foreground">
                  <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                  <span>{t('common.loading')}</span>
                </li>
              ) : null}

              {hasMore && !isLoading ? (
                <li className="border-t border-border p-1">
                  <button
                    type="button"
                    onClick={loadMore}
                    className="w-full rounded py-1 text-center text-[11px] font-medium text-primary hover:bg-accent cursor-pointer focus:outline-none"
                  >
                    {t('common.loadMore')}
                  </button>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>
    </Field>
  );
};
