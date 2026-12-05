import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreatePaymentDto, Payment, UpdatePaymentDto } from './pay.type.ts';

export const paymentService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Payment>> => {
    const { data } = await http.get<PaginatedResult<Payment>>('/payment', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Payment> => {
    const { data } = await http.get<Payment>(`/payment/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreatePaymentDto): Promise<Payment> => {
    const { data } = await http.post<Payment>('/payment/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdatePaymentDto): Promise<Payment> => {
    const { data } = await http.patch<Payment>(`/payment/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/payment/delete/${id}`);
  },

  restore: async (id: string): Promise<Payment> => {
    const { data } = await http.patch<Payment>(`/payment/restore/${id}`);
    return data;
  },
};
