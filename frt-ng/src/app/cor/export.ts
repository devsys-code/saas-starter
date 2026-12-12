export type ExportFormat = 'excel' | 'pdf' | 'xml' | 'csv';

export interface ExportPayload {
  formats: ExportFormat[];
  compressed: boolean;
}

export interface ExportColumn<T> {
  key: keyof T;
  header: string;
  formatter?: (value: T[keyof T], row: T) => string | number | boolean | null | undefined;
}

export interface XmlExportOptions {
  rootNodeName: string;
  itemNodeName: string;
}

const FORMULA_PREFIX = /^[=+\-@\t\r]/;

export const MAX_EXPORT_ROWS = 10_000;

export function escapeCsvCell(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  let str = String(raw);
  if (FORMULA_PREFIX.test(str)) {
    str = `'${str}`;
  }
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function getCellValue<T>(row: T, col: ExportColumn<T>): string | number | boolean | null | undefined {
  return col.formatter ? col.formatter(row[col.key], row) : (row[col.key] as string | number | boolean | null | undefined);
}

export function formatCsv<T>(rows: T[], columns: ExportColumn<T>[]): string {
  const headerLine = columns.map((c) => escapeCsvCell(c.header)).join(',');
  const bodyLines = rows.map((row) =>
    columns.map((col) => escapeCsvCell(getCellValue(row, col))).join(','),
  );
  return `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;
}

export async function formatXml<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  options: XmlExportOptions,
): Promise<string> {
  const { XMLBuilder } = await import('fast-xml-parser');
  const mappedRows = rows.map((row) => {
    const entry: Record<string, unknown> = {};
    for (const col of columns) {
      const tag = col.header.replace(/[^a-zA-Z0-9_-]/g, '_');
      entry[tag] = getCellValue(row, col) ?? '';
    }
    return entry;
  });

  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true,
    indentBy: '  ',
  });
  const xmlBody = builder.build({
    [options.rootNodeName]: {
      [options.itemNodeName]: mappedRows,
    },
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n${xmlBody}`;
}

export async function formatExcel<T>(rows: T[], columns: ExportColumn<T>[]): Promise<Uint8Array> {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const headerRow = columns.map((col) => ({
    value: col.header,
    fontWeight: 'bold' as const,
  }));
  const bodyRows = rows.map((row) =>
    columns.map((col) => {
      const val = getCellValue(row, col);
      return { value: val ?? '' };
    }),
  );
  const buf = await writeXlsxFile([headerRow, ...bodyRows], { sheet: 'Datos' }).toArrayBuffer();
  return new Uint8Array(buf);
}

export async function formatPdf<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  title: string,
): Promise<Uint8Array> {
  const { jsPDF } = await import('jspdf');
  const autoTableModule = await import('jspdf-autotable');
  const autoTable = autoTableModule.default;
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.setFontSize(12);
  doc.text(title, 14, 14);
  autoTable(doc, {
    startY: 20,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((col) => String(getCellValue(row, col) ?? ''))),
    styles: { fontSize: 8 },
  });
  return new Uint8Array(doc.output('arraybuffer'));
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportRows<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  payload: ExportPayload,
  xmlOptions: XmlExportOptions,
  filePrefix: string,
): Promise<void> {
  const stamp = new Date().toISOString().slice(0, 10);
  const files: { name: string; content: string | Uint8Array; mime: string }[] = [];

  for (const fmt of payload.formats) {
    if (fmt === 'csv') {
      files.push({
        name: `${filePrefix}-${stamp}.csv`,
        content: formatCsv(rows, columns),
        mime: 'text/csv;charset=utf-8;',
      });
    } else if (fmt === 'xml') {
      files.push({
        name: `${filePrefix}-${stamp}.xml`,
        content: await formatXml(rows, columns, xmlOptions),
        mime: 'application/xml;charset=utf-8;',
      });
    } else if (fmt === 'excel') {
      files.push({
        name: `${filePrefix}-${stamp}.xlsx`,
        content: await formatExcel(rows, columns),
        mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    } else if (fmt === 'pdf') {
      files.push({
        name: `${filePrefix}-${stamp}.pdf`,
        content: await formatPdf(rows, columns, filePrefix.toUpperCase()),
        mime: 'application/pdf',
      });
    }
  }

  if (payload.compressed) {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (const file of files) {
      zip.file(file.name, file.content);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, `${filePrefix}-${stamp}.zip`);
    return;
  }

  for (const file of files) {
    const part: BlobPart =
      typeof file.content === 'string'
        ? file.content
        : (file.content.buffer.slice(
            file.content.byteOffset,
            file.content.byteOffset + file.content.byteLength,
          ) as ArrayBuffer);
    downloadBlob(new Blob([part], { type: file.mime }), file.name);
  }
}
