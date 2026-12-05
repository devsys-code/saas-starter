import { useEffect, useState } from 'react';
import { normalizeApiError, type ApiError, type PaginatedResult } from '../../../cor/ser/http.ts';
import { useDebounce } from './useDebounce.ts';

export interface UseSearchSelectOptions<T extends { id: string }> {
  value: string | null | undefined;
  isOpen: boolean;
  fetchList: (
    params: { page: number; size: number; search?: string },
    signal?: AbortSignal,
  ) => Promise<PaginatedResult<T>>;
  fetchById?: (id: string, signal?: AbortSignal) => Promise<T>;
  pageSize?: number;
  enabled?: boolean;
}

export const useSearchSelect = <T extends { id: string }>({
  value,
  isOpen,
  fetchList,
  fetchById,
  pageSize = 15,
  enabled = true,
}: UseSearchSelectOptions<T>) => {
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearch = useDebounce(searchTerm, 250);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<T[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [completedKey, setCompletedKey] = useState('');
  const [error, setError] = useState<ApiError | null>(null);
  const [hydratedItem, setHydratedItem] = useState<T | null>(null);

  const requestKey = `${page}:${pageSize}:${debouncedSearch.trim()}`;
  const isLoading = isOpen && enabled && completedKey !== requestKey;

  const handleSearchChange = (next: string) => {
    setSearchTerm(next);
    setPage(1);
  };

  useEffect(() => {
    if (!isOpen || !enabled) return;

    const controller = new AbortController();

    fetchList(
      {
        page,
        size: pageSize,
        search: debouncedSearch.trim() || undefined,
      },
      controller.signal,
    )
      .then((res) => {
        if (controller.signal.aborted) return;
        setItems((prev) => {
          if (page === 1) return res.results;
          const seen = new Set(prev.map((item) => item.id));
          const merged = [...prev];
          for (const item of res.results) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              merged.push(item);
            }
          }
          return merged;
        });
        setHasMore(res.next !== null);
        setError(null);
        setCompletedKey(requestKey);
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
  }, [isOpen, enabled, page, pageSize, debouncedSearch, fetchList, requestKey]);

  useEffect(() => {
    if (!value || !fetchById || !enabled) return;

    const existing = items.find((item) => item.id === value);
    if (existing) return;

    const controller = new AbortController();
    fetchById(value, controller.signal)
      .then((item) => {
        if (!controller.signal.aborted) {
          setHydratedItem(item);
        }
      })
      .catch(() => {
        // Keep fallback UUID label if hydration fails
      });

    return () => {
      controller.abort();
    };
  }, [value, fetchById, enabled, items]);

  const loadMore = () => {
    if (hasMore && !isLoading) {
      setPage((prev) => prev + 1);
    }
  };

  const selectedItem =
    items.find((item) => item.id === value) ?? (hydratedItem?.id === value ? hydratedItem : null);

  return {
    items,
    selectedItem,
    searchTerm,
    setSearchTerm: handleSearchChange,
    hasMore,
    loadMore,
    isLoading,
    error,
  };
};
