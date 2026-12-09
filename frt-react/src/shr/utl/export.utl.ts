export interface CsvColumn<T> {
  key?: string;
  header: string;
  accessor: (row: T) => string | number | boolean | null | undefined;
}

export type ExportFormat = 'excel' | 'xlsx' | 'pdf' | 'xml' | 'csv';

export interface ExportOptions<T> {
  filename: string;
  columns: CsvColumn<T>[];
  rows: T[];
  formats: ReadonlyArray<string>;
  compressed?: boolean;
}

interface GeneratedExportFile {
  blob: Blob;
  filename: string;
}

const todayStamp = (): string => new Date().toISOString().slice(0, 10);

const downloadBlob = (blob: Blob, filename: string): void => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const toCellString = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  return String(value);
};

const toCSV = <T>(columns: CsvColumn<T>[], rows: T[]): string => {
  const delimiter = ';';
  const formatValue = (raw: string) => {
    let text = raw.replaceAll('"', '""').replace(/\r?\n/g, ' ');
    if (text.includes(delimiter) || text.includes('"')) {
      text = `"${text}"`;
    }
    return text;
  };
  const headerLine = columns.map((col) => formatValue(col.header)).join(delimiter);
  const dataLines = rows.map((row) =>
    columns.map((col) => formatValue(toCellString(col.accessor(row)))).join(delimiter),
  );
  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
};

const toSafeXmlTag = (raw: string, index: number): string => {
  const normalized = raw
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^A-Za-z0-9_.-]/g, '_')
    .replace(/^_+|_+$/g, '');
  if (!normalized) return `col_${index + 1}`;
  return /^[A-Za-z_]/.test(normalized) ? normalized : `f_${normalized}`;
};

const toXML = <T>(columns: CsvColumn<T>[], rows: T[]): string => {
  const escape = (value: string) =>
    value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&apos;');

  const xmlRows = rows
    .map((row) => {
      const fields = columns
        .map((col, idx) => {
          const tag = toSafeXmlTag(col.key ?? col.header, idx);
          const clean = toCellString(col.accessor(row)).replace(/\r?\n/g, ' ');
          return `<${tag}>${escape(clean)}</${tag}>`;
        })
        .join('');
      return `<row>${fields}</row>`;
    })
    .join('');

  return `<?xml version="1.0" encoding="utf-8"?><rows>${xmlRows}</rows>`;
};

const buildXlsx = async <T>(
  columns: CsvColumn<T>[],
  rows: T[],
  baseName: string,
): Promise<GeneratedExportFile> => {
  const XLSX = await import('xlsx');
  const sheetData = [
    columns.map((col) => col.header),
    ...rows.map((row) => columns.map((col) => toCellString(col.accessor(row)))),
  ];
  const worksheet = XLSX.utils.aoa_to_sheet(sheetData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Datos');
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  return {
    blob: new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    filename: `${baseName}.xlsx`,
  };
};

const buildPdf = async <T>(
  columns: CsvColumn<T>[],
  rows: T[],
  baseName: string,
): Promise<GeneratedExportFile> => {
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ]);

  const doc = new jsPDF({ unit: 'pt', compress: true, orientation: 'landscape' });
  const head = [columns.map((col) => col.header)];
  const body = rows.map((row) => columns.map((col) => toCellString(col.accessor(row))));

  const pageW = doc.internal.pageSize.getWidth();
  doc.setFillColor(17, 94, 89);
  doc.rect(0, 0, pageW, 52, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Reporte', 40, 28);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, 40, 42);

  autoTable(doc, {
    head,
    body,
    startY: 70,
    theme: 'grid',
    styles: {
      fontSize: 8,
      cellPadding: 4,
      overflow: 'linebreak',
      valign: 'middle',
      textColor: [30, 41, 59],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
      cellWidth: 'auto',
    },
    headStyles: {
      fillColor: [14, 116, 144],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: { fillColor: [240, 249, 255] },
    margin: { left: 20, right: 20, top: 70, bottom: 20 },
    tableWidth: 'auto',
    pageBreak: 'auto',
    bodyStyles: { minCellHeight: 10 },
  });

  return { blob: doc.output('blob'), filename: `${baseName}.pdf` };
};

const FORMAT_MAP: Record<string, 'csv' | 'xlsx' | 'xml' | 'pdf'> = {
  excel: 'xlsx',
  xlsx: 'xlsx',
  pdf: 'pdf',
  xml: 'xml',
  csv: 'csv',
};

const buildExportFile = async <T>(
  columns: CsvColumn<T>[],
  rows: T[],
  format: 'csv' | 'xlsx' | 'xml' | 'pdf',
  baseName: string,
): Promise<GeneratedExportFile | null> => {
  if (rows.length === 0) return null;

  if (format === 'csv') {
    return {
      blob: new Blob([toCSV(columns, rows)], { type: 'text/csv;charset=utf-8;' }),
      filename: `${baseName}.csv`,
    };
  }
  if (format === 'xml') {
    return {
      blob: new Blob([toXML(columns, rows)], { type: 'application/xml;charset=utf-8;' }),
      filename: `${baseName}.xml`,
    };
  }
  if (format === 'xlsx') {
    return buildXlsx(columns, rows, baseName);
  }
  return buildPdf(columns, rows, baseName);
};

/** Generates and downloads table exports (CSV, XML, XLSX, PDF, optionally zipped). */
export const exportData = async <T>({
  filename,
  columns,
  rows,
  formats,
  compressed = false,
}: ExportOptions<T>): Promise<void> => {
  if (rows.length === 0 || formats.length === 0 || columns.length === 0) return;

  const cleanBase = filename.replace(/\.(csv|xlsx|pdf|xml|zip)$/i, '');
  const stampedBase = `${cleanBase}_${todayStamp()}`;

  const generated: GeneratedExportFile[] = [];
  for (const fmt of formats) {
    const mapped = FORMAT_MAP[fmt] ?? 'csv';
    const file = await buildExportFile(columns, rows, mapped, stampedBase);
    if (file) generated.push(file);
  }

  if (generated.length === 0) return;

  if (compressed) {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    for (const file of generated) {
      zip.file(file.filename, file.blob);
    }
    const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
    downloadBlob(zipBlob, `${stampedBase}.zip`);
    return;
  }

  for (const file of generated) {
    downloadBlob(file.blob, file.filename);
  }
};
