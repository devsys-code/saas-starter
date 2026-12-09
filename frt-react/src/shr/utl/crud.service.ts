import { http, type PaginatedResult } from '../../cor/ser/http.ts';

/** Standard CRUD client interface shared by React module services. */
export interface CrudClient<TRow, TCreate, TUpdate> {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => Promise<PaginatedResult<TRow>>;
  detail: (id: string, isActive?: boolean, signal?: AbortSignal) => Promise<TRow>;
  create: (payload: TCreate) => Promise<TRow>;
  update: (id: string, payload: TUpdate) => Promise<TRow>;
  remove: (id: string) => Promise<void>;
  restore: (id: string) => Promise<TRow>;
}

/** Builds a standardized arrow-function CRUD client for a backend resource prefix (e.g. `'/person'`). */
export const createCrudService = <TRow, TCreate, TUpdate>(
  resource: string,
): CrudClient<TRow, TCreate, TUpdate> => ({
  list: async (params, signal) => {
    const { data } = await http.get<PaginatedResult<TRow>>(resource, { params, signal });
    return data;
  },

  detail: async (id, isActive = true, signal) => {
    const { data } = await http.get<TRow>(`${resource}/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload) => {
    const { data } = await http.post<TRow>(`${resource}/create`, payload);
    return data;
  },

  update: async (id, payload) => {
    const { data } = await http.patch<TRow>(`${resource}/update/${id}`, payload);
    return data;
  },

  remove: async (id) => {
    await http.delete(`${resource}/delete/${id}`);
  },

  restore: async (id) => {
    const { data } = await http.patch<TRow>(`${resource}/restore/${id}`);
    return data;
  },
});
