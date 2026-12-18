import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { Payment, PaymentFilter } from './pay.type.ts';

export class PaymentService extends BaseCrudService<Payment, PaymentFilter> {
  constructor() {
    super('/payment');
  }

  listPayment = (params: PaymentFilter, signal?: AbortSignal) => this.list(params, signal);
  detailPayment = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);
  createPayment = (dto: Partial<Payment>) => this.create(dto);
  updatePayment = (id: string, dto: Partial<Payment>) => this.update(id, dto);
  deletePayment = (id: string) => this.delete(id);
  restorePayment = (id: string) => this.restore(id);
}

export const paymentService = new PaymentService();
export const paymentQueries = createCrudQueries('payments', paymentService);
