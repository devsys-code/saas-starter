import { useRef, useState } from 'react';
import { normalizeApiError, type ApiError } from '../../../cor/ser/http.ts';
import { exportData, type CsvColumn } from '../export.utl.ts';

interface UseExportOptions<T, TFilter> {
  filename: string;
  columns: CsvColumn<T>[];
  fetchAll: (filter: TFilter, signal?: AbortSignal) => Promise<{ results: T[]; count?: number }>;
}

export interface RunExportRequest<TFilter> {
  filter: TFilter;
  formats: ReadonlyArray<string>;
  compressed: boolean;
}

export const useExport = <T, TFilter>({
  filename,
  columns,
  fetchAll,
}: UseExportOptions<T, TFilter>) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState<ApiError | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const runExport = async ({ filter, formats, compressed }: RunExportRequest<TFilter>) => {
    if (formats.length === 0) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsExporting(true);
    setExportError(null);
    try {
      const { results, count } = await fetchAll(filter, controller.signal);
      if (!controller.signal.aborted) {
        if (results.length === 0) {
          setExportError({
            statusCode: 0,
            message: 'No hay registros para exportar',
            messages: ['No hay registros para exportar'],
          });
        } else {
          await exportData({
            filename,
            columns,
            rows: results,
            formats,
            compressed,
          });
          // El backend limita size=0 (MAX_EXPORT_SIZE): avisar si la exportación quedó truncada.
          if (count !== undefined && count > results.length) {
            const message = `Se exportaron ${results.length} de ${count} registros (límite del servidor). Aplica filtros para exportar el resto.`;
            setExportError({ statusCode: 0, message, messages: [message] });
          }
        }
        setIsExporting(false);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setExportError(normalizeApiError(err));
        setIsExporting(false);
      }
    }
  };

  return {
    isExporting,
    exportError,
    runExport,
  };
};
