import { httpResource } from '@angular/common/http';
import { computed, linkedSignal, signal, type TemplateRef } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { normalizeApiError } from '../../cor/ser/errors';
import type { ApiError, PaginatedResult } from '../../cor/ser/models';
import type { CrudApi } from '../api/crud-api';

export type OrderDir = 'asc' | 'desc';

export type ColumnFilterConfig =
  | { type: 'text'; keyPrefix: string; placeholder?: string }
  | { type: 'exact'; key: string; placeholder?: string }
  | { type: 'select'; key: string; options: ReadonlyArray<{ value: string; label: string }> }
  | { type: 'date'; keyPrefix: string }
  | { type: 'numberRange'; minKey: string; maxKey: string };

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
  filter?: ColumnFilterConfig;
  cell?: (row: T) => string;
  cellTemplate?: TemplateRef<{ $implicit: T }>;
}

export const createCrudTable = <T extends { id: string }, TCreate, TUpdate>(
  service: CrudApi<T, TCreate, TUpdate>,
) => {
  const size = signal(10);
  const isActive = signal(true);
  const search = signal('');
  const orderBy = signal<string | null>(null);
  const orderDir = signal<OrderDir | null>(null);
  const columnFilters = signal<Record<string, string>>({});
  const selectedIds = signal<Set<string>>(new Set());
  const idFilterActive = signal(false);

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
      filters: columnFilters(),
      idFilter: idFilterActive(),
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

    for (const [k, v] of Object.entries(columnFilters())) {
      const trimmed = v.trim();
      if (trimmed) params[k] = trimmed;
    }

    if (idFilterActive() && selectedIds().size > 0) {
      params['id'] = Array.from(selectedIds()).join(',');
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

  const rows = computed(() => list.value()?.results ?? []);

  const activeFilterCount = computed(() => {
    let total = Object.values(columnFilters()).filter((v) => v.trim().length > 0).length;
    if (idFilterActive() && selectedIds().size > 0) total += 1;
    return total;
  });

  const allSelected = computed(() => {
    const currentRows = rows();
    if (currentRows.length === 0) return false;
    const selected = selectedIds();
    return currentRows.every((r) => selected.has(r.id));
  });

  const toggleSort = (key: string): void => {
    if (orderBy() === key) {
      orderDir.set(orderDir() === 'asc' ? 'desc' : 'asc');
    } else {
      orderBy.set(key);
      orderDir.set('asc');
    }
  };

  const setColumnFilter = (key: string, value: string): void => {
    columnFilters.update((prev) => {
      const next = { ...prev };
      if (!value.trim()) {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
  };

  const toggleSelect = (id: string): void => {
    selectedIds.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = (): void => {
    const currentRows = rows();
    if (currentRows.length === 0) return;
    if (allSelected()) {
      selectedIds.update((prev) => {
        const next = new Set(prev);
        for (const r of currentRows) next.delete(r.id);
        return next;
      });
    } else {
      selectedIds.update((prev) => {
        const next = new Set(prev);
        for (const r of currentRows) next.add(r.id);
        return next;
      });
    }
  };

  const toggleIdFilter = (): void => {
    if (idFilterActive()) {
      idFilterActive.set(false);
    } else if (selectedIds().size > 0) {
      idFilterActive.set(true);
    }
  };

  const clearFilters = (): void => {
    search.set('');
    columnFilters.set({});
    idFilterActive.set(false);
    selectedIds.set(new Set());
  };

  const refreshAndClear = (): void => {
    clearFilters();
    list.reload();
  };

  return {
    page,
    size,
    isActive,
    search,
    orderBy,
    orderDir,
    columnFilters,
    selectedIds,
    idFilterActive,
    activeFilterCount,
    allSelected,
    query,
    list,
    error,
    rows,
    count: computed(() => list.value()?.count ?? 0),
    lastPage: computed(() => list.value()?.last ?? 1),
    toggleSort,
    setColumnFilter,
    toggleSelect,
    toggleSelectAll,
    toggleIdFilter,
    clearFilters,
    refreshAndClear,
    setPage: (next: number) => page.set(next),
    setSize: (next: number) => size.set(next),
    setSearch: (next: string) => search.set(next),
    setActive: (next: boolean) => {
      isActive.set(next);
      selectedIds.set(new Set());
      idFilterActive.set(false);
    },
    refresh: () => list.reload(),
  };
};

export type CrudTable<T extends { id: string }> = ReturnType<typeof createCrudTable<T, unknown, unknown>>;
