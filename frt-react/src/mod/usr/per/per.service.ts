import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { CreatePersonDto, Person, UpdatePersonDto } from './per.type.ts';

const base = createCrudService<Person, CreatePersonDto, UpdatePersonDto>('/person');

export const personService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreatePersonDto) => base.create(payload),

  update: (id: string, payload: UpdatePersonDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
