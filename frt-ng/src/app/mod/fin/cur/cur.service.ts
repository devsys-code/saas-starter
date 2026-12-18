import { Injectable } from '@angular/core';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { Currency, CurrencyFilter } from './cur.type';

export const CURRENCY_QUERY_KEYS = {
  all: ['currencies'] as const,
  list: (params: CurrencyFilter) => ['currencies', 'list', params] as const,
};

@Injectable({ providedIn: 'root' })
export class CurService extends BaseCrudService<Currency, CurrencyFilter> {
  protected readonly resource = '/currency';

  listCurrency = (params: CurrencyFilter, signal?: AbortSignal) => this.list(params, signal);
  detailCurrency = (id: string, isActive = true) => this.detail(id, isActive);
  createCurrency = (dto: Partial<Currency>) => this.create(dto);
  updateCurrency = (id: string, dto: Partial<Currency>) => this.update(id, dto);
  deleteCurrency = (id: string) => this.delete(id);
  restoreCurrency = (id: string) => this.restore(id);
}
