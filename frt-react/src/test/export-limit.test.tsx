import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useExport } from '../shr/utl/hks/useExport.ts';

vi.mock('../shr/utl/export.utl.ts', () => ({ exportData: vi.fn(() => Promise.resolve()) }));

describe('useExport', () => {
  it('avisa cuando el backend trunca la exportación (size=0 con tope)', async () => {
    const rows = [{ id: '1' }, { id: '2' }];
    const { result } = renderHook(() =>
      useExport<{ id: string }, Record<string, unknown>>({
        filename: 'tareas',
        columns: [{ key: 'id', header: 'ID', accessor: (r) => r.id }],
        fetchAll: () => Promise.resolve({ results: rows, count: 25000 }),
      }),
    );

    await act(() => result.current.runExport({ filter: {}, formats: ['csv'], compressed: false }));

    expect(result.current.isExporting).toBe(false);
    expect(result.current.exportError?.message).toContain('2 de 25000');
  });

  it('no muestra aviso cuando se exporta todo', async () => {
    const { result } = renderHook(() =>
      useExport<{ id: string }, Record<string, unknown>>({
        filename: 'tareas',
        columns: [{ key: 'id', header: 'ID', accessor: (r) => r.id }],
        fetchAll: () => Promise.resolve({ results: [{ id: '1' }], count: 1 }),
      }),
    );

    await act(() => result.current.runExport({ filter: {}, formats: ['csv'], compressed: false }));

    expect(result.current.exportError).toBeNull();
  });
});
