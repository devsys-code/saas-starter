import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { CreateCurrencyDto, Currency, UpdateCurrencyDto } from './cur.type.ts';

const base = createCrudService<Currency, CreateCurrencyDto, UpdateCurrencyDto>('/currency');

export const currencyService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateCurrencyDto) => base.create(payload),

  update: (id: string, payload: UpdateCurrencyDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
