import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreateCurrencyDto, Currency, UpdateCurrencyDto } from './cur.type.ts';

export const currencyService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Currency>> => {
    const { data } = await http.get<PaginatedResult<Currency>>('/currency', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Currency> => {
    const { data } = await http.get<Currency>(`/currency/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateCurrencyDto): Promise<Currency> => {
    const { data } = await http.post<Currency>('/currency/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateCurrencyDto): Promise<Currency> => {
    const { data } = await http.patch<Currency>(`/currency/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/currency/delete/${id}`);
  },

  restore: async (id: string): Promise<Currency> => {
    const { data } = await http.patch<Currency>(`/currency/restore/${id}`);
    return data;
  },
};
