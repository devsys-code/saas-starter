import { Injectable } from '@angular/core';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { ExchangeRate, ExchangeRateFilter } from './rat.type';

export const EXCHANGE_RATE_QUERY_KEYS = {
  all: ['exchange-rates'] as const,
  list: (params: ExchangeRateFilter) => ['exchange-rates', 'list', params] as const,
};

@Injectable({ providedIn: 'root' })
export class RatService extends BaseCrudService<ExchangeRate, ExchangeRateFilter> {
  protected readonly resource = '/exchange-rate';

  listExchangeRate = (params: ExchangeRateFilter, signal?: AbortSignal) => this.list(params, signal);
  detailExchangeRate = (id: string, isActive = true) => this.detail(id, isActive);
  createExchangeRate = (dto: Partial<ExchangeRate>) => this.create(dto);
  updateExchangeRate = (id: string, dto: Partial<ExchangeRate>) => this.update(id, dto);
  deleteExchangeRate = (id: string) => this.delete(id);
  restoreExchangeRate = (id: string) => this.restore(id);
}
