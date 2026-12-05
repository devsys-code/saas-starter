import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type {
  CreateSubscriptionDto,
  Subscription,
  UpdateSubscriptionDto,
} from './sub.type.ts';

export const subscriptionService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Subscription>> => {
    const { data } = await http.get<PaginatedResult<Subscription>>('/subscription', {
      params,
      signal,
    });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Subscription> => {
    const { data } = await http.get<Subscription>(`/subscription/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateSubscriptionDto): Promise<Subscription> => {
    const { data } = await http.post<Subscription>('/subscription/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateSubscriptionDto): Promise<Subscription> => {
    const { data } = await http.patch<Subscription>(`/subscription/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/subscription/delete/${id}`);
  },

  restore: async (id: string): Promise<Subscription> => {
    const { data } = await http.patch<Subscription>(`/subscription/restore/${id}`);
    return data;
  },
};
