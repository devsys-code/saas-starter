import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type {
  CreateExchangeRateDto,
  ExchangeRate,
  UpdateExchangeRateDto,
} from './fxr.type.ts';

export const exchangeRateService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<ExchangeRate>> => {
    const { data } = await http.get<PaginatedResult<ExchangeRate>>('/exchange-rate', {
      params,
      signal,
    });
    return data;
  },

  latest: async (
    from: string,
    to: string,
    at?: string,
    signal?: AbortSignal,
  ): Promise<ExchangeRate> => {
    const { data } = await http.get<ExchangeRate>('/exchange-rate/latest', {
      params: at ? { from, to, at } : { from, to },
      signal,
    });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<ExchangeRate> => {
    const { data } = await http.get<ExchangeRate>(`/exchange-rate/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateExchangeRateDto): Promise<ExchangeRate> => {
    const { data } = await http.post<ExchangeRate>('/exchange-rate/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateExchangeRateDto): Promise<ExchangeRate> => {
    const { data } = await http.patch<ExchangeRate>(`/exchange-rate/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/exchange-rate/delete/${id}`);
  },

  restore: async (id: string): Promise<ExchangeRate> => {
    const { data } = await http.patch<ExchangeRate>(`/exchange-rate/restore/${id}`);
    return data;
  },
};
