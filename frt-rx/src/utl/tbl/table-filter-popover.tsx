import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../cor/i18n-context.ts';
import { Button } from '../frm/button.tsx';
import { Icon } from '../uix/icon.tsx';
import { FILTER_DATE_INPUT_CLASS } from '../ui/classes.ts';

export type ColumnFilterConfig =
  | { type: 'text'; keyPrefix: string; placeholder?: string }
  | { type: 'select'; key: string; options: { value: string; label: string }[] }
  | { type: 'date'; keyPrefix: string };

export interface TableFilterPopoverProps {
  columnLabel: string;
  filter: ColumnFilterConfig;
  values: Record<string, string | number | boolean | undefined>;
  onApply: (patch: Record<string, string | undefined>) => void;
}

function getFilterKeys(filter: ColumnFilterConfig): string[] {
  if (filter.type === 'text') {
    return [
      `${filter.keyPrefix}__contains`,
      `${filter.keyPrefix}__startswith`,
      `${filter.keyPrefix}__endswith`,
      `${filter.keyPrefix}__exact`,
    ];
  }
  if (filter.type === 'select') {
    return [filter.key];
  }
  return [filter.keyPrefix, `${filter.keyPrefix}__gte`, `${filter.keyPrefix}__lte`];
}

export function TableFilterPopover({
  columnLabel,
  filter,
  values,
  onApply,
}: TableFilterPopoverProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const keys = getFilterKeys(filter);
  const isActive = keys.some((k) => {
    const v = values[k];
    return v !== undefined && v !== '';
  });

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (!open && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setPos({
              top: rect.bottom + 4,
              left: Math.min(rect.left, window.innerWidth - 252),
            });
          }
          setOpen((v) => !v);
        }}
        aria-label={t('table.filterColumn', { column: columnLabel })}
        className={`rounded p-0.5 transition-opacity hover:bg-accent ${
          isActive ? 'text-primary opacity-100' : 'text-muted opacity-0 group-hover/th:opacity-100 focus-visible:opacity-100'
        }`}
      >
        <Icon name="filter" size={11} />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 mt-1 w-60 whitespace-normal rounded-xl border border-border bg-popover p-3 text-left font-normal text-popover-foreground shadow-xl animate-scale-in"
          style={{ top: pos.top, left: pos.left }}
        >
          {filter.type === 'text' && (
            <TextFilterBody
              filter={filter}
              values={values}
              onApply={(patch) => {
                onApply(patch);
                setOpen(false);
              }}
            />
          )}
          {filter.type === 'select' && (
            <SelectFilterBody
              filter={filter}
              values={values}
              onApply={(patch) => {
                onApply(patch);
                setOpen(false);
              }}
            />
          )}
          {filter.type === 'date' && (
            <DateFilterBody
              filter={filter}
              values={values}
              onApply={(patch) => {
                onApply(patch);
                setOpen(false);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

function TextFilterBody({
  filter,
  values,
  onApply,
}: {
  filter: Extract<ColumnFilterConfig, { type: 'text' }>;
  values: Record<string, string | number | boolean | undefined>;
  onApply: (patch: Record<string, string | undefined>) => void;
}) {
  const { t } = useI18n();
  const prefix = filter.keyPrefix;
  const initialMode = values[`${prefix}__startswith`]
    ? 'startswith'
    : values[`${prefix}__endswith`]
      ? 'endswith'
      : values[`${prefix}__exact`]
        ? 'exact'
        : 'contains';

  const [mode, setMode] = useState<'contains' | 'startswith' | 'endswith' | 'exact'>(initialMode);
  const [draft, setDraft] = useState(String(values[`${prefix}__${initialMode}`] ?? ''));

  const clearPatch = (): Record<string, string | undefined> => ({
    [`${prefix}__contains`]: undefined,
    [`${prefix}__startswith`]: undefined,
    [`${prefix}__endswith`]: undefined,
    [`${prefix}__exact`]: undefined,
  });

  const apply = () => {
    const patch = clearPatch();
    const val = draft.trim();
    if (val) patch[`${prefix}__${mode}`] = val;
    onApply(patch);
  };

  const modes = [
    { value: 'contains', label: t('table.filterMode.contains') },
    { value: 'startswith', label: t('table.filterMode.startswith') },
    { value: 'endswith', label: t('table.filterMode.endswith') },
    { value: 'exact', label: t('table.filterMode.exact') },
  ] as const;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-1">
        {modes.map((m) => (
          <label
            key={m.value}
            className={`flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-2xs transition-colors ${
              mode === m.value
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-foreground hover:bg-secondary'
            }`}
          >
            <input
              type="radio"
              name={`filter-mode-${prefix}`}
              value={m.value}
              checked={mode === m.value}
              onChange={() => setMode(m.value)}
              className="size-3 accent-primary"
            />
            <span className="truncate">{m.label}</span>
          </label>
        ))}
      </div>
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            apply();
          }
        }}
        placeholder={filter.placeholder ?? t('table.filterValuePlaceholder')}
        className="block h-6.25 w-full rounded-md border border-input bg-surface px-2 text-xs text-foreground"
      />
      <div className="flex justify-end gap-1 pt-1">
        <Button variant="ghost" size="sm" onClick={() => onApply(clearPatch())}>
          {t('common.clear')}
        </Button>
        <Button variant="primary" size="sm" onClick={apply}>
          {t('common.apply')}
        </Button>
      </div>
    </div>
  );
}

function SelectFilterBody({
  filter,
  values,
  onApply,
}: {
  filter: Extract<ColumnFilterConfig, { type: 'select' }>;
  values: Record<string, string | number | boolean | undefined>;
  onApply: (patch: Record<string, string | undefined>) => void;
}) {
  const { t } = useI18n();
  const raw = String(values[filter.key] ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(raw ? raw.split(',').filter(Boolean) : []),
  );

  const toggle = (val: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        {filter.options.map((opt) => (
          <label
            key={opt.value}
            className="flex cursor-pointer items-center gap-2 rounded px-1.5 py-1 text-xs hover:bg-secondary"
          >
            <input
              type="checkbox"
              checked={selected.has(opt.value)}
              onChange={() => toggle(opt.value)}
              className="size-3.5 rounded border-input accent-primary"
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-1 pt-1">
        <Button variant="ghost" size="sm" onClick={() => onApply({ [filter.key]: undefined })}>
          {t('common.clear')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() =>
            onApply({
              [filter.key]: selected.size > 0 ? Array.from(selected).join(',') : undefined,
            })
          }
        >
          {t('common.apply')}
        </Button>
      </div>
    </div>
  );
}

function DateFilterBody({
  filter,
  values,
  onApply,
}: {
  filter: Extract<ColumnFilterConfig, { type: 'date' }>;
  values: Record<string, string | number | boolean | undefined>;
  onApply: (patch: Record<string, string | undefined>) => void;
}) {
  const { t } = useI18n();
  const prefix = filter.keyPrefix;
  const [exact, setExact] = useState(String(values[prefix] ?? ''));
  const [gte, setGte] = useState(String(values[`${prefix}__gte`] ?? ''));
  const [lte, setLte] = useState(String(values[`${prefix}__lte`] ?? ''));

  const clearPatch = (): Record<string, string | undefined> => ({
    [prefix]: undefined,
    [`${prefix}__gte`]: undefined,
    [`${prefix}__lte`]: undefined,
  });

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        <span className="text-2xs text-muted">{t('table.dateExact')}</span>
        <input
          type="date"
          value={exact}
          onChange={(e) => {
            setExact(e.target.value);
            if (e.target.value) {
              setGte('');
              setLte('');
            }
          }}
          className={FILTER_DATE_INPUT_CLASS}
        />
      </div>
      <div className="space-y-1">
        <span className="text-2xs text-muted">{t('table.dateFrom')}</span>
        <input
          type="date"
          value={gte}
          onChange={(e) => {
            setGte(e.target.value);
            if (e.target.value) setExact('');
          }}
          className={FILTER_DATE_INPUT_CLASS}
        />
      </div>
      <div className="space-y-1">
        <span className="text-2xs text-muted">{t('table.dateTo')}</span>
        <input
          type="date"
          value={lte}
          onChange={(e) => {
            setLte(e.target.value);
            if (e.target.value) setExact('');
          }}
          className={FILTER_DATE_INPUT_CLASS}
        />
      </div>
      <div className="flex justify-end gap-1 pt-1">
        <Button variant="ghost" size="sm" onClick={() => onApply(clearPatch())}>
          {t('common.clear')}
        </Button>
        <Button
          variant="primary"
          size="sm"
          onClick={() =>
            onApply({
              [prefix]: exact || undefined,
              [`${prefix}__gte`]: exact ? undefined : gte || undefined,
              [`${prefix}__lte`]: exact ? undefined : lte || undefined,
            })
          }
        >
          {t('common.apply')}
        </Button>
      </div>
    </div>
  );
}
