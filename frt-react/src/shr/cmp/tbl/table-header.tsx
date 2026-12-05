import {
  Archive,
  Download,
  File,
  FileCode,
  FileSpreadsheet,
  FileText,
  ListChecks,
  Plus,
  RotateCcw,
  Search,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import { useClickOutside } from '../../utl/hks/useClickOutside.ts';
import { Badge } from '../uix/badge.tsx';
import { Icon, IconButton } from '../uix/icon.tsx';

const FORMAT_OPTIONS = [
  { key: 'excel', label: 'Excel', icon: FileSpreadsheet },
  { key: 'pdf', label: 'PDF', icon: FileText },
  { key: 'xml', label: 'XML', icon: FileCode },
  { key: 'csv', label: 'CSV', icon: File },
] as const;

const TOOLBAR_ICON =
  'text-primary bg-transparent hover:bg-transparent hover:text-primary-hover border-0';

export interface TableExportPayload {
  formats: string[];
  compressed: boolean;
}

export interface TableHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  isActive: boolean;
  onIsActiveChange: (isActive: boolean) => void;
  activeFilterCount: number;
  onClearFilters: () => void;
  selectedCount: number;
  idFilterActive: boolean;
  onToggleIdFilter: () => void;
  onRefresh: () => void;
  isLoading: boolean;
  canWrite: boolean;
  entityName: string;
  onAdd: () => void;
  canExport: boolean;
  isExporting: boolean;
  onExport: (payload: TableExportPayload) => void;
}

export const TableHeader = ({
  search,
  onSearchChange,
  isActive,
  onIsActiveChange,
  activeFilterCount,
  onClearFilters,
  selectedCount,
  idFilterActive,
  onToggleIdFilter,
  onRefresh,
  isLoading,
  canWrite,
  entityName,
  onAdd,
  canExport,
  isExporting,
  onExport,
}: TableHeaderProps) => {
  const { t } = useI18n();
  const searchId = useId();
  const exportRef = useRef<HTMLDivElement | null>(null);
  const [searchVisible, setSearchVisible] = useState(Boolean(search));
  const [exportOpen, setExportOpen] = useState(false);
  const [selectedFormats, setSelectedFormats] = useState<Set<string>>(() => new Set());

  const closeAndResetFormats = () => {
    setExportOpen(false);
    setSelectedFormats(new Set());
  };

  useClickOutside(exportRef, closeAndResetFormats, exportOpen);

  const toggleFormat = (key: string) => {
    setSelectedFormats((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const emitExport = (compressed: boolean) => {
    if (selectedFormats.size === 0 || isExporting) return;
    onExport({ formats: Array.from(selectedFormats), compressed });
    closeAndResetFormats();
  };

  const canDownload = selectedFormats.size > 0 && !isExporting;

  return (
    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 border-b border-border px-2 py-1 shrink-0 bg-surface">
      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 sm:gap-3 w-full min-w-0">
        <label htmlFor={searchId} className="sr-only">
          {t('table.searchAria')}
        </label>
        <input
          id={searchId}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('common.search')}
          className={`h-[26px] rounded-md border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-primary transition-opacity duration-150 ${
            searchVisible || search.trim()
              ? 'w-full sm:w-auto sm:flex-1 sm:min-w-[140px] order-2 sm:order-none opacity-100'
              : 'hidden sm:block sm:flex-1 sm:min-w-0 opacity-0 pointer-events-none'
          }`}
        />

        {activeFilterCount > 0 || search.trim() ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-[24px] items-center gap-1 rounded px-1.5 text-[11px] font-medium text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer shrink-0"
          >
            <X size={12} aria-hidden="true" />
            <span>{t('common.clear')}</span>
            {activeFilterCount > 0 ? <Badge variant="primary">{activeFilterCount}</Badge> : null}
          </button>
        ) : null}

        <div className="ml-auto flex items-center gap-2.5 shrink-0">
          <IconButton
            icon={Search}
            label={t('table.toggleSearch')}
            size={14}
            onClick={() => setSearchVisible((v) => !v)}
            className={`${TOOLBAR_ICON} ${searchVisible ? 'text-primary-hover' : ''}`.trim()}
          />

          <IconButton
            icon={!isActive ? ToggleRight : ToggleLeft}
            label={!isActive ? t('table.showActive') : t('table.showDeleted')}
            size={14}
            onClick={() => onIsActiveChange(!isActive)}
            className={
              !isActive
                ? 'text-danger bg-transparent hover:bg-transparent hover:text-danger border-0'
                : TOOLBAR_ICON
            }
          />

          {canExport ? (
            <div ref={exportRef} className="relative inline-flex items-center">
              <IconButton
                icon={Download}
                label={isExporting ? t('table.exporting') : t('table.export')}
                size={14}
                spin={isExporting}
                disabled={isExporting}
                aria-expanded={exportOpen}
                aria-haspopup="menu"
                aria-controls="table-export-menu"
                onClick={() => setExportOpen((prev) => !prev)}
                className={`${TOOLBAR_ICON} ${exportOpen ? 'text-primary-hover' : ''}`.trim()}
              />

              {exportOpen ? (
                <div
                  id="table-export-menu"
                  role="menu"
                  className="absolute right-0 top-full z-40 mt-1.5 w-52 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-surface p-3 shadow-md dark:shadow-none animate-fade-in"
                >
                  <div className="mb-2 text-xs font-normal text-muted">
                    {selectedCount > 0
                      ? t('table.selectedRecords', { count: selectedCount })
                      : t('table.allRecords')}
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {FORMAT_OPTIONS.map((fmt) => (
                      <label
                        key={fmt.key}
                        title={fmt.label}
                        className="flex items-center gap-2 rounded-lg border border-border bg-transparent px-2 py-1.5 text-xs font-normal text-foreground hover:bg-accent/60 dark:hover:bg-accent transition-colors cursor-pointer select-none"
                      >
                        <input
                          type="checkbox"
                          checked={selectedFormats.has(fmt.key)}
                          onChange={() => toggleFormat(fmt.key)}
                          aria-label={fmt.label}
                          className="h-3 w-3 rounded border-input accent-primary"
                        />
                        <Icon icon={fmt.icon} size={14} className="text-muted-foreground" />
                        <span>{fmt.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    <button
                      type="button"
                      onClick={closeAndResetFormats}
                      title={t('common.cancel')}
                      aria-label={t('table.cancelExport')}
                      className="flex-1 inline-flex items-center justify-center rounded-md border border-border bg-transparent px-2 py-1.5 text-muted hover:bg-accent transition-colors cursor-pointer"
                    >
                      <Icon icon={X} size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => emitExport(false)}
                      disabled={!canDownload}
                      title={t('table.export')}
                      aria-label={t('table.downloadFiles')}
                      className="flex-1 inline-flex items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover transition-colors disabled:bg-primary/40 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Icon icon={Download} size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => emitExport(true)}
                      disabled={!canDownload}
                      title="ZIP"
                      aria-label={t('table.downloadZip')}
                      className="flex-1 inline-flex items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover transition-colors disabled:bg-primary/40 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Icon icon={Archive} size={12} />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <IconButton
            icon={ListChecks}
            label={
              idFilterActive
                ? t('table.clearIdFilter')
                : selectedCount > 0
                  ? t('table.filterSelected', { count: selectedCount })
                  : t('table.selectToFilter')
            }
            size={14}
            onClick={onToggleIdFilter}
            className={`${TOOLBAR_ICON} ${idFilterActive || selectedCount > 0 ? 'text-primary-hover' : ''}`.trim()}
          />

          <IconButton
            icon={RotateCcw}
            label={t('table.refresh')}
            size={14}
            spin={isLoading}
            disabled={isLoading}
            onClick={onRefresh}
            className={TOOLBAR_ICON}
          />

          {canWrite ? (
            <IconButton
              icon={Plus}
              label={t('table.newRecord', { entity: entityName })}
              size={14}
              onClick={onAdd}
              className={TOOLBAR_ICON}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
};
