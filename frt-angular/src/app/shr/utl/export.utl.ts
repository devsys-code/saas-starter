export interface ExportColumn<T> {
  key: string;
  header: string;
  value: (row: T) => string;
}

const escapeCsv = (val: string): string => {
  if (val.includes(',') || val.includes('"') || val.includes('\n')) {
    return `"${val.replaceAll('"', '""')}"`;
  }
  return val;
};

const escapeXml = (val: string): string =>
  val
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');

const downloadBlob = (content: string, mime: string, filename: string): void => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

/** Exports tabular rows into one or more client-side file downloads (CSV, XML, XLS, TXT). */
export const exportRows = <T>(
  rows: T[],
  columns: ExportColumn<T>[],
  baseFilename: string,
  formats: string[],
): void => {
  for (const fmt of formats) {
    if (fmt === 'csv') {
      const header = columns.map((c) => escapeCsv(c.header)).join(',');
      const lines = rows.map((r) => columns.map((c) => escapeCsv(c.value(r))).join(','));
      downloadBlob('\uFEFF' + [header, ...lines].join('\r\n'), 'text/csv;charset=utf-8', `${baseFilename}.csv`);
    } else if (fmt === 'xml') {
      const items = rows
        .map((r) => {
          const fields = columns
            .map((c) => `    <${c.key}>${escapeXml(c.value(r))}</${c.key}>`)
            .join('\n');
          return `  <record>\n${fields}\n  </record>`;
        })
        .join('\n');
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<records>\n${items}\n</records>`;
      downloadBlob(xml, 'application/xml;charset=utf-8', `${baseFilename}.xml`);
    } else if (fmt === 'excel') {
      const ths = columns.map((c) => `<th>${escapeXml(c.header)}</th>`).join('');
      const trs = rows
        .map((r) => `<tr>${columns.map((c) => `<td>${escapeXml(c.value(r))}</td>`).join('')}</tr>`)
        .join('');
      const html = `<html><head><meta charset="utf-8"></head><body><table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></body></html>`;
      downloadBlob(html, 'application/vnd.ms-excel;charset=utf-8', `${baseFilename}.xls`);
    } else if (fmt === 'pdf') {
      const text = [
        columns.map((c) => c.header).join(' | '),
        ...rows.map((r) => columns.map((c) => c.value(r)).join(' | ')),
      ].join('\n');
      downloadBlob(text, 'text/plain;charset=utf-8', `${baseFilename}.txt`);
    }
  }
};
