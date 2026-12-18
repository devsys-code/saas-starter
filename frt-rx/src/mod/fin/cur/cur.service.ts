import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { Currency, CurrencyFilter } from './cur.type.ts';

export class CurrencyService extends BaseCrudService<Currency, CurrencyFilter> {
  constructor() {
    super('/currency');
  }

  listCurrency = (params: CurrencyFilter, signal?: AbortSignal) => this.list(params, signal);
  detailCurrency = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);
  createCurrency = (dto: Partial<Currency>) => this.create(dto);
  updateCurrency = (id: string, dto: Partial<Currency>) => this.update(id, dto);
  deleteCurrency = (id: string) => this.delete(id);
  restoreCurrency = (id: string) => this.restore(id);
}

export const currencyService = new CurrencyService();
export const currencyQueries = createCrudQueries('currencies', currencyService);
