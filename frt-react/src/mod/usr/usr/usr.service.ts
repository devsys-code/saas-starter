import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreateUserDto, UpdateUserDto, UserRecord } from './usr.type.ts';

export const userService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<UserRecord>> => {
    const { data } = await http.get<PaginatedResult<UserRecord>>('/user', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<UserRecord> => {
    const { data } = await http.get<UserRecord>(`/user/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateUserDto): Promise<UserRecord> => {
    const { data } = await http.post<UserRecord>('/user/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateUserDto): Promise<UserRecord> => {
    const { data } = await http.patch<UserRecord>(`/user/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/user/delete/${id}`);
  },

  restore: async (id: string): Promise<UserRecord> => {
    const { data } = await http.patch<UserRecord>(`/user/restore/${id}`);
    return data;
  },
};
