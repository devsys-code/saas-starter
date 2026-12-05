import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useId } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { IconButton } from '../uix/icon.tsx';

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100, 500, 1000] as const;

export interface TableFooterProps {
  count: number;
  page: number;
  size: number;
  lastPage: number;
  onPageChange: (page: number) => void;
  onSizeChange: (size: number) => void;
  isLoading: boolean;
}

export const TableFooter = ({
  count,
  page,
  size,
  lastPage,
  onPageChange,
  onSizeChange,
  isLoading,
}: TableFooterProps) => {
  const { t } = useI18n();
  const sizeSelectId = useId();
  const safeLastPage = Math.max(1, lastPage);
  const start = count === 0 ? 0 : (page - 1) * size + 1;
  const end = Math.min(page * size, count);
  const isFirst = page <= 1 || isLoading;
  const isLast = page >= safeLastPage || isLoading;

  return (
    <div className="flex flex-wrap items-center justify-end gap-y-1 border-t border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 px-2 sm:px-3 min-h-[26px] py-0.5 text-[11px] text-slate-600 dark:text-zinc-300 shrink-0 leading-none">
      <div className="flex flex-wrap items-center justify-end gap-2 min-h-[20px]">
        <div className="flex items-center gap-1">
          <label htmlFor={sizeSelectId} className="hidden sm:inline text-[11px] leading-none">
            {t('table.pageSize')}
          </label>
          <select
            id={sizeSelectId}
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            disabled={isLoading}
            aria-label={t('table.pageSizeAria')}
            className="h-[18px] rounded border border-border bg-surface px-1 text-[11px] text-foreground focus:outline-none"
          >
            {PAGE_SIZE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <span className="text-[11px] leading-none whitespace-nowrap">
          {t('table.range', { start, end, count })}
        </span>

        <div className="flex items-center gap-1">
          <IconButton
            icon={ChevronsLeft}
            label={t('table.firstPage')}
            size={13}
            disabled={isFirst}
            onClick={() => onPageChange(1)}
            className="text-foreground! disabled:cursor-not-allowed"
          />
          <IconButton
            icon={ChevronLeft}
            label={t('table.prevPage')}
            size={13}
            disabled={isFirst}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            className="text-foreground! disabled:cursor-not-allowed"
          />
          <IconButton
            icon={ChevronRight}
            label={t('table.nextPage')}
            size={13}
            disabled={isLast}
            onClick={() => onPageChange(Math.min(safeLastPage, page + 1))}
            className="text-foreground! disabled:cursor-not-allowed"
          />
          <IconButton
            icon={ChevronsRight}
            label={t('table.lastPage')}
            size={13}
            disabled={isLast}
            onClick={() => onPageChange(safeLastPage)}
            className="text-foreground! disabled:cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
};
