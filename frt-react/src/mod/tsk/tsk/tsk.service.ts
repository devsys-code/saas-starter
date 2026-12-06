import { http, type PaginatedResult } from '../../../cor/ser/http.ts';
import type { CreateTaskDto, Task, UpdateTaskDto } from './tsk.type.ts';

export const taskService = {
  list: async (
    params: Record<string, unknown>,
    signal?: AbortSignal,
  ): Promise<PaginatedResult<Task>> => {
    const { data } = await http.get<PaginatedResult<Task>>('/task', { params, signal });
    return data;
  },

  detail: async (id: string, isActive = true, signal?: AbortSignal): Promise<Task> => {
    const { data } = await http.get<Task>(`/task/detail/${id}`, {
      params: { is_active: isActive },
      signal,
    });
    return data;
  },

  create: async (payload: CreateTaskDto): Promise<Task> => {
    const { data } = await http.post<Task>('/task/create', payload);
    return data;
  },

  update: async (id: string, payload: UpdateTaskDto): Promise<Task> => {
    const { data } = await http.patch<Task>(`/task/update/${id}`, payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await http.delete(`/task/delete/${id}`);
  },

  restore: async (id: string): Promise<Task> => {
    const { data } = await http.patch<Task>(`/task/restore/${id}`);
    return data;
  },
};
