import { http } from '../../../cor/ser/http.ts';
import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type {
  CreateExchangeRateDto,
  ExchangeRate,
  UpdateExchangeRateDto,
} from './fxr.type.ts';

const base = createCrudService<
  ExchangeRate,
  CreateExchangeRateDto,
  UpdateExchangeRateDto
>('/exchange-rate');

export const exchangeRateService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateExchangeRateDto) => base.create(payload),

  update: (id: string, payload: UpdateExchangeRateDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),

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
};
