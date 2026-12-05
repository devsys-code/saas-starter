import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { PaginatedResult } from '../cor/ser/http.ts';
import { useCrudTable } from '../shr/utl/hks/useCrudTable.ts';

interface Row {
  id: string;
}

const emptyPage = (): PaginatedResult<Row> => ({
  count: 0,
  page: 1,
  size: 10,
  next: null,
  previous: null,
  first: 1,
  last: 1,
  results: [],
});

describe('useCrudTable orden por defecto', () => {
  it('no envía order_by ni order_dir hasta que el usuario ordena una columna', async () => {
    const calls: Record<string, unknown>[] = [];
    const fetchList = (params: Record<string, unknown>) => {
      calls.push(params);
      return Promise.resolve(emptyPage());
    };

    const { result } = renderHook(() => useCrudTable<Row>({ fetchList }));

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(calls[0]).not.toHaveProperty('order_by');
    expect(calls[0]).not.toHaveProperty('order_dir');
    expect(result.current.orderBy).toBeNull();
    expect(result.current.orderDir).toBeNull();

    act(() => {
      result.current.toggleSort('title');
    });

    await waitFor(() => {
      expect(calls.some((params) => params.order_by === 'title')).toBe(true);
    });

    const sorted = calls.find((params) => params.order_by === 'title');
    expect(sorted).toMatchObject({ order_by: 'title', order_dir: 'asc' });
  });
});
