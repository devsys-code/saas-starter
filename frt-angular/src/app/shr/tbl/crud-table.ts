import { httpResource } from '@angular/common/http';
import { computed, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { normalizeApiError } from '../../cor/ser/errors';
import type { ApiError } from '../../cor/ser/models';
import type { PaginatedResult } from '../../cor/ser/models';
import type { CrudApi } from '../api/crud-api';

export type OrderDir = 'asc' | 'desc';

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  cell: (row: T) => string;
}

export const createCrudTable = <T extends { id: string }, TCreate, TUpdate>(
  service: CrudApi<T, TCreate, TUpdate>,
) => {
  const size = signal(10);
  const isActive = signal(true);
  const search = signal('');
  const orderBy = signal<string | null>(null);
  const orderDir = signal<OrderDir | null>(null);
  const debouncedSearch = toSignal(
    toObservable(search).pipe(debounceTime(300), distinctUntilChanged()),
    { initialValue: '' },
  );
  const page = linkedSignal({
    source: () => ({
      search: debouncedSearch(),
      active: isActive(),
      size: size(),
      orderBy: orderBy(),
      orderDir: orderDir(),
    }),
    computation: () => 1,
  });

  const query = computed(() => {
    const params: Record<string, string> = {
      page: String(page()),
      size: String(size()),
      is_active: String(isActive()),
    };
    const term = debouncedSearch().trim();
    if (term) params['search'] = term;
    const field = orderBy();
    const dir = orderDir();
    if (field && dir) {
      params['order_by'] = field;
      params['order_dir'] = dir;
    }
    return params;
  });

  const list = httpResource<PaginatedResult<T>>(() => ({
    url: service.listUrl(),
    params: query(),
  }));

  const error = computed<ApiError | null>(() => {
    const current = list.error();
    return current ? normalizeApiError(current) : null;
  });

  const toggleSort = (key: string): void => {
    if (orderBy() === key) {
      orderDir.set(orderDir() === 'asc' ? 'desc' : 'asc');
    } else {
      orderBy.set(key);
      orderDir.set('asc');
    }
  };

  return {
    page,
    size,
    isActive,
    search,
    orderBy,
    orderDir,
    query,
    list,
    error,
    rows: computed(() => list.value()?.results ?? []),
    count: computed(() => list.value()?.count ?? 0),
    lastPage: computed(() => list.value()?.last ?? 1),
    toggleSort,
    setPage: (next: number) => page.set(next),
    setSize: (next: number) => size.set(next),
    setSearch: (next: string) => search.set(next),
    setActive: (next: boolean) => isActive.set(next),
    refresh: () => list.reload(),
  };
};

export type CrudTable<T extends { id: string }> = ReturnType<typeof createCrudTable<T, unknown, unknown>>;
