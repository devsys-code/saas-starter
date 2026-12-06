import { useEffect, useState } from 'react';
import { normalizeApiError, type ApiError, type PaginatedResult } from '../../../cor/ser/http.ts';
import { useDebounce } from './useDebounce.ts';

export type OrderDir = 'asc' | 'desc';

export interface UseCrudTableOptions<TRow extends { id: string }> {
  fetchList: (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ) => Promise<PaginatedResult<TRow>>;
  defaultSize?: number;
}

export const useCrudTable = <TRow extends { id: string }>({
  fetchList,
  defaultSize = 10,
}: UseCrudTableOptions<TRow>) => {
  const [page, setPage] = useState(1);
  const [size, setSizeState] = useState(defaultSize);
  const [isActive, setIsActiveState] = useState(true);
  const [search, setSearchState] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  // El orden por defecto lo decide el backend. No se envía order_by/order_dir
  // hasta que el usuario pulsa un encabezado (sin flecha de orden inicial).
  const [orderBy, setOrderBy] = useState<string | null>(null);
  const [orderDir, setOrderDir] = useState<OrderDir | null>(null);
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [refreshTick, setRefreshTick] = useState(0);

  const [data, setData] = useState<PaginatedResult<TRow> | null>(null);
  const [completedKey, setCompletedKey] = useState('');
  const [error, setError] = useState<ApiError | null>(null);

  const requestKey = JSON.stringify({
    page,
    size,
    isActive,
    debouncedSearch: debouncedSearch.trim(),
    orderBy,
    orderDir,
    columnFilters,
    refreshTick,
  });

  const isLoading = completedKey !== requestKey;

  const withOrder = (params: Record<string, unknown>): Record<string, unknown> => {
    if (orderBy && orderDir) {
      params.order_by = orderBy;
      params.order_dir = orderDir;
    }
    return params;
  };

  const buildQueryParams = (overrideSize?: number): Record<string, unknown> => {
    const params: Record<string, unknown> = {
      page: overrideSize === 0 ? 1 : page,
      size: overrideSize ?? size,
      is_active: isActive,
    };
    withOrder(params);

    const trimmedSearch = debouncedSearch.trim();
    if (trimmedSearch) {
      params.search = trimmedSearch;
    }

    for (const [key, val] of Object.entries(columnFilters)) {
      const trimmed = val.trim();
      if (trimmed) {
        params[key] = trimmed;
      }
    }

    return params;
  };

  useEffect(() => {
    const controller = new AbortController();

    const params: Record<string, unknown> = {
      page,
      size,
      is_active: isActive,
    };
    if (orderBy && orderDir) {
      params.order_by = orderBy;
      params.order_dir = orderDir;
    }
    const trimmedSearch = debouncedSearch.trim();
    if (trimmedSearch) {
      params.search = trimmedSearch;
    }
    for (const [key, val] of Object.entries(columnFilters)) {
      const trimmed = val.trim();
      if (trimmed) {
        params[key] = trimmed;
      }
    }

    fetchList(params, controller.signal)
      .then((res) => {
        if (!controller.signal.aborted) {
          setData(res);
          setError(null);
          setSelectedIds(new Set());
          setCompletedKey(requestKey);
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(normalizeApiError(err));
          setCompletedKey(requestKey);
        }
      });

    return () => {
      controller.abort();
    };
  }, [
    fetchList,
    page,
    size,
    isActive,
    debouncedSearch,
    orderBy,
    orderDir,
    columnFilters,
    refreshTick,
    requestKey,
  ]);

  const setSize = (nextSize: number) => {
    setSizeState(nextSize);
    setPage(1);
  };

  const setIsActive = (nextActive: boolean) => {
    setIsActiveState(nextActive);
    setPage(1);
    setSelectedIds(new Set());
  };

  const setSearch = (nextSearch: string) => {
    setSearchState(nextSearch);
    setPage(1);
  };

  const toggleSort = (columnKey: string) => {
    if (orderBy === columnKey) {
      setOrderDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(columnKey);
      setOrderDir('asc');
    }
    setPage(1);
  };

  const setColumnFilter = (key: string, value: string) => {
    setColumnFilters((prev) => {
      const next = { ...prev };
      if (!value.trim()) {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
    setPage(1);
  };

  const clearFilters = () => {
    setSearchState('');
    setColumnFilters({});
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const rows = data?.results ?? [];

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      if (rows.length > 0 && rows.every((r) => prev.has(r.id))) {
        return new Set();
      }
      return new Set(rows.map((r) => r.id));
    });
  };

  const clearSelection = () => {
    setSelectedIds(new Set());
  };

  const refresh = () => {
    setRefreshTick((prev) => prev + 1);
  };

  return {
    rows,
    count: data?.count ?? 0,
    page: data?.page ?? page,
    size,
    lastPage: data?.last ?? 1,
    isActive,
    search,
    orderBy,
    orderDir,
    columnFilters,
    selectedIds,
    isLoading,
    error,
    setPage,
    setSize,
    setIsActive,
    setSearch,
    toggleSort,
    setColumnFilter,
    clearFilters,
    toggleSelect,
    toggleSelectAll,
    clearSelection,
    refresh,
    buildQueryParams,
  };
};
