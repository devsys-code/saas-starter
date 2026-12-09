import { http } from '../../../cor/ser/http.ts';
import type { UpdateUserDto, UserRecord } from './usr.type.ts';

export const userService = {
  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<UserRecord> => {
    const { data } = await http.get<UserRecord>(`/user/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  update: async (id: string, payload: UpdateUserDto): Promise<UserRecord> => {
    const { data } = await http.patch<UserRecord>(`/user/update/${id}`, payload);
    return data;
  },
};
