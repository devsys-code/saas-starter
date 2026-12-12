import { useI18n } from '../../cor/i18n-context.ts';
import { Select } from '../frm/select.tsx';
import { IconButton } from '../uix/icon.tsx';

export interface TableFooterProps {
  count: number;
  page: number;
  size: number;
  last: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  showingText: string;
  sizeLabel: string;
  prevLabel: string;
  nextLabel: string;
}

const SIZE_OPTIONS = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
  { value: '500', label: '500' },
  { value: '1000', label: '1000' },
];

export function TableFooter({
  count,
  page,
  size,
  last,
  onPageChange,
  onSizeChange,
  showingText,
  sizeLabel,
  prevLabel,
  nextLabel,
}: TableFooterProps) {
  const { t } = useI18n();
  return (
    <div className="flex min-h-6.5 shrink-0 flex-wrap items-center justify-end gap-2 border-t border-slate-200 bg-slate-100 px-2 py-0.5 text-2xs leading-none text-slate-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 sm:px-3">
      <div className="flex items-center gap-1">
        <span>{sizeLabel}:</span>
        <Select
          aria-label={sizeLabel}
          value={String(size)}
          onChange={(e) => onSizeChange(Number(e.target.value))}
          options={SIZE_OPTIONS}
          className="h-4.5 w-16 rounded border border-border bg-surface px-1 text-2xs"
        />
      </div>

      <span className="tabular-nums">{showingText}</span>

      <div className="flex items-center gap-1">
        <IconButton
          name="chevronsLeft"
          label={t('pagination.first')}
          size={13}
          disabled={page <= 1 || count === 0}
          onClick={() => onPageChange(1)}
          className="text-foreground!"
        />
        <IconButton
          name="chevronLeft"
          label={prevLabel}
          size={13}
          disabled={page <= 1 || count === 0}
          onClick={() => onPageChange(page - 1)}
          className="text-foreground!"
        />
        <IconButton
          name="chevronRight"
          label={nextLabel}
          size={13}
          disabled={page >= last || count === 0}
          onClick={() => onPageChange(page + 1)}
          className="text-foreground!"
        />
        <IconButton
          name="chevronsRight"
          label={t('pagination.last')}
          size={13}
          disabled={page >= last || count === 0}
          onClick={() => onPageChange(last)}
          className="text-foreground!"
        />
      </div>
    </div>
  );
}
