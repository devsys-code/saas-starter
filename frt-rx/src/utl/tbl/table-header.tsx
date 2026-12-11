import { useEffect, useId, useRef, useState } from 'react';
import type { ExportFormat, ExportPayload } from '../../cor/export.ts';
import { Badge } from '../uix/badge.tsx';
import { Icon, IconButton, type IconName } from '../uix/icon.tsx';

const FORMAT_OPTIONS: { key: ExportFormat; label: string; icon: IconName }[] = [
  { key: 'excel', label: 'Excel', icon: 'fileSpreadsheet' },
  { key: 'pdf', label: 'PDF', icon: 'fileText' },
  { key: 'xml', label: 'XML', icon: 'fileCode' },
  { key: 'csv', label: 'CSV', icon: 'file' },
];

export interface TableHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  isActive: boolean;
  onIsActiveChange: (isActive: boolean) => void;
  activeFilterCount: number;
  onClearFilters: () => void;
  selectedCount: number;
  idFilterActive: boolean;
  onToggleIdFilter: () => void;
  isLoading: boolean;
  isExporting: boolean;
  onRefresh: () => void;
  onCreate: () => void;
  onExport: (payload: ExportPayload) => void;
}

export function TableHeader({
  search,
  onSearchChange,
  searchPlaceholder,
  isActive,
  onIsActiveChange,
  activeFilterCount,
  onClearFilters,
  selectedCount,
  idFilterActive,
  onToggleIdFilter,
  isLoading,
  isExporting,
  onRefresh,
  onCreate,
  onExport,
}: TableHeaderProps) {
  const searchId = useId();
  const exportRef = useRef<HTMLDivElement>(null);
  const [searchVisible, setSearchVisible] = useState(Boolean(search));
  const [exportOpen, setExportOpen] = useState(false);
  const [selectedFormats, setSelectedFormats] = useState<Set<ExportFormat>>(() => new Set());

  const closeExport = () => {
    setExportOpen(false);
    setSelectedFormats(new Set());
  };

  useEffect(() => {
    if (!exportOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (!exportRef.current?.contains(e.target as Node)) closeExport();
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [exportOpen]);

  const toggleFormat = (fmt: ExportFormat) => {
    setSelectedFormats((prev) => {
      const next = new Set(prev);
      if (next.has(fmt)) next.delete(fmt);
      else next.add(fmt);
      return next;
    });
  };

  const emitExport = (compressed: boolean) => {
    if (selectedFormats.size === 0 || isExporting) return;
    onExport({ formats: Array.from(selectedFormats), compressed });
    closeExport();
  };

  const showSearch = searchVisible || search.trim().length > 0;

  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border bg-surface px-3">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <label htmlFor={searchId} className="sr-only">
          {searchPlaceholder}
        </label>
        <input
          id={searchId}
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className={`h-7 rounded-md border border-border bg-background px-3 text-xs text-foreground placeholder:text-muted transition-opacity duration-150 focus:outline-none focus:ring-1 focus:ring-primary ${
            showSearch
              ? 'min-w-0 flex-1 opacity-100'
              : 'pointer-events-none w-0 flex-1 border-transparent opacity-0'
          }`}
        />

        {(activeFilterCount > 0 || search.trim().length > 0) && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-6 shrink-0 items-center gap-1 rounded px-1.5 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Icon name="close" size={12} />
            <span>Limpiar</span>
            {activeFilterCount > 0 && <Badge variant="primary">{activeFilterCount}</Badge>}
          </button>
        )}
      </div>

      <div className="ml-auto flex shrink-0 items-center gap-2.5">
        <IconButton
          name="search"
          label={searchPlaceholder}
          size={14}
          onClick={() => setSearchVisible((v) => !v)}
          className={`bg-transparent hover:bg-transparent ${searchVisible ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`}
        />

        <IconButton
          name={isActive ? 'toggleLeft' : 'toggleRight'}
          label={isActive ? 'Ver eliminados' : 'Ver activos'}
          size={14}
          onClick={() => onIsActiveChange(!isActive)}
          className={`bg-transparent hover:bg-transparent ${!isActive ? 'text-danger hover:text-danger' : 'text-primary hover:text-primary-hover'}`}
        />

        <div ref={exportRef} className="relative inline-flex items-center">
          <IconButton
            name="download"
            label="Exportar"
            size={14}
            spin={isExporting}
            disabled={isExporting}
            onClick={() => setExportOpen((v) => !v)}
            className={`bg-transparent hover:bg-transparent ${exportOpen ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`}
          />

          {exportOpen && (
            <div
              role="menu"
              className="absolute top-full right-0 z-40 mt-1.5 w-52 rounded-xl border border-border bg-surface p-3 shadow-lg animate-fade-in"
            >
              <div className="mb-2 text-xs text-muted">
                {selectedCount > 0
                  ? `${selectedCount} seleccionados`
                  : 'Todos los registros'}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {FORMAT_OPTIONS.map((fmt) => (
                  <label
                    key={fmt.key}
                    className="flex cursor-pointer select-none items-center gap-2 rounded-lg border border-border px-2 py-1.5 text-xs text-foreground hover:bg-secondary/70"
                  >
                    <input
                      type="checkbox"
                      checked={selectedFormats.has(fmt.key)}
                      onChange={() => toggleFormat(fmt.key)}
                      className="size-3 rounded border-input accent-primary"
                    />
                    <Icon name={fmt.icon} size={13} className="text-muted-foreground" />
                    <span>{fmt.label}</span>
                  </label>
                ))}
              </div>

              <div className="mt-2.5 flex gap-1.5">
                <button
                  type="button"
                  onClick={closeExport}
                  aria-label="Cerrar exportación"
                  className="inline-flex flex-1 items-center justify-center rounded-md border border-border px-2 py-1.5 text-muted hover:bg-secondary"
                >
                  <Icon name="close" size={13} />
                </button>
                <button
                  type="button"
                  disabled={selectedFormats.size === 0 || isExporting}
                  onClick={() => emitExport(false)}
                  aria-label="Descargar archivos"
                  title="Descargar individual"
                  className="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="download" size={13} />
                </button>
                <button
                  type="button"
                  disabled={selectedFormats.size === 0 || isExporting}
                  onClick={() => emitExport(true)}
                  aria-label="Descargar ZIP"
                  title="Comprimir en ZIP"
                  className="inline-flex flex-1 items-center justify-center rounded-md bg-primary px-2 py-1.5 text-primary-foreground hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Icon name="archive" size={13} />
                </button>
              </div>
            </div>
          )}
        </div>

        <IconButton
          name="listChecks"
          label={
            idFilterActive
              ? 'Quitar filtro por selección'
              : selectedCount > 0
                ? `Filtrar ${selectedCount} seleccionados`
                : 'Selecciona filas para filtrar'
          }
          size={14}
          onClick={onToggleIdFilter}
          className={`bg-transparent hover:bg-transparent ${idFilterActive || selectedCount > 0 ? 'text-primary-hover' : 'text-primary hover:text-primary-hover'}`}
        />

        <IconButton
          name="refresh"
          label="Actualizar"
          size={14}
          spin={isLoading}
          disabled={isLoading}
          onClick={onRefresh}
          className="bg-transparent text-primary hover:bg-transparent hover:text-primary-hover"
        />

        <IconButton
          name="plus"
          label="Crear"
          size={14}
          onClick={onCreate}
          className="bg-transparent text-primary hover:bg-transparent hover:text-primary-hover"
        />
      </div>
    </div>
  );
}
