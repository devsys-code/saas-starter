import { Filter } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { useClickOutside } from '../../utl/hks/useClickOutside.ts';
import { Button } from '../frm/button.tsx';
import type { ColumnFilterConfig } from './table.tsx';

export interface TableFilterPopoverProps {
  columnHeader: string;
  filter: ColumnFilterConfig;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

const getFilterKeys = (filter: ColumnFilterConfig): string[] => {
  switch (filter.type) {
    case 'text':
      return [`${filter.keyPrefix}_contains`, `${filter.keyPrefix}_starts`, `${filter.keyPrefix}_ends`];
    case 'exact':
    case 'select':
      return [filter.key];
    case 'date':
      return [filter.keyPrefix, `${filter.keyPrefix}_from`, `${filter.keyPrefix}_to`];
    case 'numberRange':
      return [filter.minKey, filter.maxKey];
  }
};

const TextFilterBody = ({
  filter,
  values,
  onChange,
  onClear,
  onClose,
}: {
  filter: Extract<ColumnFilterConfig, { type: 'text' | 'exact' }>;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
  onClose: () => void;
}) => {
  const { t } = useI18n();
  const modeId = useId();
  const inputId = useId();
  const initialMode =
    filter.type === 'text'
      ? values[`${filter.keyPrefix}_starts`]
        ? 'starts'
        : values[`${filter.keyPrefix}_ends`]
          ? 'ends'
          : 'contains'
      : 'contains';

  const [mode, setMode] = useState<'contains' | 'starts' | 'ends'>(initialMode);
  const [draft, setDraft] = useState(() =>
    filter.type === 'text'
      ? values[`${filter.keyPrefix}_${initialMode}`] ?? ''
      : values[filter.key] ?? '',
  );

  const apply = () => {
    if (filter.type === 'text') {
      onChange(`${filter.keyPrefix}_contains`, '');
      onChange(`${filter.keyPrefix}_starts`, '');
      onChange(`${filter.keyPrefix}_ends`, '');
      onChange(`${filter.keyPrefix}_${mode}`, draft.trim());
    } else {
      onChange(filter.key, draft.trim());
    }
    onClose();
  };

  return (
    <div className="space-y-2">
      {filter.type === 'text' ? (
        <div>
          <label htmlFor={modeId} className="sr-only">
            Modo de coincidencia
          </label>
          <select
            id={modeId}
            value={mode}
            onChange={(e) => setMode(e.target.value as 'contains' | 'starts' | 'ends')}
            className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
          >
            <option value="contains">{t('filter.contains')}</option>
            <option value="starts">{t('filter.starts')}</option>
            <option value="ends">{t('filter.ends')}</option>
          </select>
        </div>
      ) : null}

      <div>
        <label htmlFor={inputId} className="sr-only">
          Valor
        </label>
        <input
          id={inputId}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              apply();
            }
          }}
          placeholder={filter.placeholder ?? t('filter.value')}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>

      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={onClear}>
          {t('common.clear')}
        </Button>
        <Button size="xs" onClick={apply}>
          {t('common.apply')}
        </Button>
      </div>
    </div>
  );
};

const DateFilterBody = ({
  keyPrefix,
  values,
  onChange,
  onClear,
  onClose,
}: {
  keyPrefix: string;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
  onClose: () => void;
}) => {
  const { t } = useI18n();
  const exactId = useId();
  const fromId = useId();
  const toId = useId();

  return (
    <div className="space-y-2">
      <div>
        <label htmlFor={exactId} className="mb-0.5 block text-[10px] text-muted-foreground">
          {t('filter.exactDay')}
        </label>
        <input
          id={exactId}
          type="date"
          value={values[keyPrefix] ?? ''}
          onChange={(e) => onChange(keyPrefix, e.target.value)}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>
      <div>
        <label htmlFor={fromId} className="mb-0.5 block text-[10px] text-muted-foreground">
          {t('filter.from')}
        </label>
        <input
          id={fromId}
          type="date"
          value={values[`${keyPrefix}_from`] ?? ''}
          onChange={(e) => onChange(`${keyPrefix}_from`, e.target.value)}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>
      <div>
        <label htmlFor={toId} className="mb-0.5 block text-[10px] text-muted-foreground">
          {t('filter.to')}
        </label>
        <input
          id={toId}
          type="date"
          value={values[`${keyPrefix}_to`] ?? ''}
          onChange={(e) => onChange(`${keyPrefix}_to`, e.target.value)}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={onClear}>
          {t('common.clear')}
        </Button>
        <Button size="xs" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  );
};

const NumberRangeFilterBody = ({
  minKey,
  maxKey,
  values,
  onChange,
  onClear,
  onClose,
}: {
  minKey: string;
  maxKey: string;
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  onClear: () => void;
  onClose: () => void;
}) => {
  const { t } = useI18n();
  const minId = useId();
  const maxId = useId();

  return (
    <div className="space-y-2">
      <div>
        <label htmlFor={minId} className="mb-0.5 block text-[10px] text-muted-foreground">
          {t('filter.min')}
        </label>
        <input
          id={minId}
          type="number"
          min={0}
          step="0.01"
          value={values[minKey] ?? ''}
          onChange={(e) => onChange(minKey, e.target.value)}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>
      <div>
        <label htmlFor={maxId} className="mb-0.5 block text-[10px] text-muted-foreground">
          {t('filter.max')}
        </label>
        <input
          id={maxId}
          type="number"
          min={0}
          step="0.01"
          value={values[maxKey] ?? ''}
          onChange={(e) => onChange(maxKey, e.target.value)}
          className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
        />
      </div>
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="xs" onClick={onClear}>
          {t('common.clear')}
        </Button>
        <Button size="xs" onClick={onClose}>
          {t('common.close')}
        </Button>
      </div>
    </div>
  );
};

export const TableFilterPopover = ({
  columnHeader,
  filter,
  values,
  onChange,
}: TableFilterPopoverProps) => {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const selectId = useId();

  useClickOutside(popoverRef, () => setIsOpen(false), isOpen);

  const keys = getFilterKeys(filter);
  const hasActiveFilter = keys.some((k) => Boolean(values[k]?.trim()));

  const clearColumnFilter = () => {
    for (const k of keys) {
      onChange(k, '');
    }
    setIsOpen(false);
  };

  return (
    <div ref={popoverRef} className="relative inline-flex">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t('table.filterBy', { label: columnHeader })}
        aria-expanded={isOpen}
        className={`rounded p-0.5 transition-all duration-150 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring cursor-pointer ${
          hasActiveFilter || isOpen
            ? 'opacity-100 text-primary'
            : 'opacity-0 group-hover/th:opacity-80 hover:opacity-100! focus-visible:opacity-100 text-muted-foreground'
        }`}
      >
        <Filter size={11} aria-hidden="true" />
      </button>

      {isOpen ? (
        <div className="absolute top-full left-0 z-50 mt-1 min-w-[190px] max-w-[calc(100vw-1rem)] rounded-lg border border-border bg-popover p-2.5 text-left font-normal normal-case text-popover-foreground shadow-xl space-y-2">
          <div className="text-[10px] font-medium text-muted uppercase tracking-wide">
            {columnHeader}
          </div>

          {filter.type === 'text' || filter.type === 'exact' ? (
            <TextFilterBody
              filter={filter}
              values={values}
              onChange={onChange}
              onClear={clearColumnFilter}
              onClose={() => setIsOpen(false)}
            />
          ) : null}

          {filter.type === 'select' ? (
            <div className="space-y-2">
              <label htmlFor={selectId} className="sr-only">
                Opción
              </label>
              <select
                id={selectId}
                value={values[filter.key] ?? ''}
                onChange={(e) => {
                  onChange(filter.key, e.target.value);
                  setIsOpen(false);
                }}
                className="h-7 w-full rounded-md border border-input bg-card px-2 text-xs text-foreground"
              >
                <option value="">{t('common.all')}</option>
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {hasActiveFilter ? (
                <div className="flex justify-end">
                  <Button variant="ghost" size="xs" onClick={clearColumnFilter}>
                    {t('common.clear')}
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}

          {filter.type === 'date' ? (
            <DateFilterBody
              keyPrefix={filter.keyPrefix}
              values={values}
              onChange={onChange}
              onClear={clearColumnFilter}
              onClose={() => setIsOpen(false)}
            />
          ) : null}

          {filter.type === 'numberRange' ? (
            <NumberRangeFilterBody
              minKey={filter.minKey}
              maxKey={filter.maxKey}
              values={values}
              onChange={onChange}
              onClear={clearColumnFilter}
              onClose={() => setIsOpen(false)}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
};
