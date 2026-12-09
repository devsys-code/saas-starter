import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { UpdateUserDto, UserRecord } from './usr.type.ts';

const base = createCrudService<UserRecord, never, UpdateUserDto>('/user');

export const userService = {
  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  update: (id: string, payload: UpdateUserDto) => base.update(id, payload),
};
