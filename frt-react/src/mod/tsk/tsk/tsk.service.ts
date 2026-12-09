import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { CreateTaskDto, Task, UpdateTaskDto } from './tsk.type.ts';

const base = createCrudService<Task, CreateTaskDto, UpdateTaskDto>('/task');

export const taskService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateTaskDto) => base.create(payload),

  update: (id: string, payload: UpdateTaskDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
