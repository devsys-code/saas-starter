import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreatePersonDto, Person, UpdatePersonDto } from './per.type.ts';

export const personService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Person>> => {
    const { data } = await http.get<PaginatedResult<Person>>('/person', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Person> => {
    const { data } = await http.get<Person>(`/person/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreatePersonDto): Promise<Person> => {
    const { data } = await http.post<Person>('/person/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdatePersonDto): Promise<Person> => {
    const { data } = await http.patch<Person>(`/person/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/person/delete/${id}`);
  },

  restore: async (id: string): Promise<Person> => {
    const { data } = await http.patch<Person>(`/person/restore/${id}`);
    return data;
  },
};
