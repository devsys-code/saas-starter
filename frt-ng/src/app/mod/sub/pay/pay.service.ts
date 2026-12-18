import { Injectable } from '@angular/core';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { Payment, PaymentFilter } from './pay.type';

export const PAYMENT_QUERY_KEYS = {
  all: ['payments'] as const,
  list: (params: PaymentFilter) => ['payments', 'list', params] as const,
};

@Injectable({ providedIn: 'root' })
export class PayService extends BaseCrudService<Payment, PaymentFilter> {
  protected readonly resource = '/payment';

  listPayment = (params: PaymentFilter, signal?: AbortSignal) => this.list(params, signal);
  detailPayment = (id: string, isActive = true) => this.detail(id, isActive);
  createPayment = (dto: Partial<Payment>) => this.create(dto);
  updatePayment = (id: string, dto: Partial<Payment>) => this.update(id, dto);
  deletePayment = (id: string) => this.delete(id);
  restorePayment = (id: string) => this.restore(id);
}
