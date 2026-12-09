import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { CreatePaymentDto, Payment, UpdatePaymentDto } from './pay.type.ts';

const base = createCrudService<Payment, CreatePaymentDto, UpdatePaymentDto>('/payment');

export const paymentService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreatePaymentDto) => base.create(payload),

  update: (id: string, payload: UpdatePaymentDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
