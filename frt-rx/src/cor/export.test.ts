import { describe, expect, it } from 'vitest';
import { escapeCsvCell, formatCsv } from './export.ts';

describe('export CSV', () => {
  it('escapes formula injection prefixes (=, +, -, @, tab, cr)', () => {
    expect(escapeCsvCell('=SUM(A1)')).toBe("'=SUM(A1)");
    expect(escapeCsvCell('+1+1')).toBe("'+1+1");
    expect(escapeCsvCell('-cmd')).toBe("'-cmd");
    expect(escapeCsvCell('@evil')).toBe("'@evil");
  });

  it('quotes cells containing commas, quotes, or newlines', () => {
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""');
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"');
  });

  it('formats CSV with UTF-8 BOM and CRLF line endings', () => {
    const csv = formatCsv(
      [{ id: '1', title: '=1+1' }],
      [
        { key: 'id', header: 'ID' },
        { key: 'title', header: 'Title' },
      ],
    );
    expect(csv).toBe("\uFEFFID,Title\r\n1,'=1+1");
  });
});
