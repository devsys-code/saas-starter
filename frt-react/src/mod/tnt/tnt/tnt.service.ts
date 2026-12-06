import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreateTenantDto, Tenant, UpdateTenantDto } from './tnt.type.ts';

export const tenantService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Tenant>> => {
    const { data } = await http.get<PaginatedResult<Tenant>>('/tenant', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Tenant> => {
    const { data } = await http.get<Tenant>(`/tenant/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateTenantDto): Promise<Tenant> => {
    const { data } = await http.post<Tenant>('/tenant/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateTenantDto): Promise<Tenant> => {
    const { data } = await http.patch<Tenant>(`/tenant/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/tenant/delete/${id}`);
  },

  restore: async (id: string): Promise<Tenant> => {
    const { data } = await http.patch<Tenant>(`/tenant/restore/${id}`);
    return data;
  },
};
