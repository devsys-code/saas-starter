import { createCrudQueries } from '../../../utl/fnc/crud.query';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { ExchangeRate, ExchangeRateFilter } from './rat.type';

export class ExchangeRateService extends BaseCrudService<ExchangeRate, ExchangeRateFilter> {
  constructor() {
    super('/exchange-rate');
  }

  listExchangeRate = (params: ExchangeRateFilter, signal?: AbortSignal) => this.list(params, signal);
  detailExchangeRate = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);
  createExchangeRate = (dto: Partial<ExchangeRate>) => this.create(dto);
  updateExchangeRate = (id: string, dto: Partial<ExchangeRate>) => this.update(id, dto);
  deleteExchangeRate = (id: string) => this.delete(id);
  restoreExchangeRate = (id: string) => this.restore(id);
}

export const exchangeRateService = new ExchangeRateService();
export const exchangeRateQueries = createCrudQueries('exchange-rates', exchangeRateService);
