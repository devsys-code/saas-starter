import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { User, UserFilter } from './usr.type.ts';

export class UserService extends BaseCrudService<User, UserFilter> {
  constructor() {
    super('/user');
  }

  detailUser = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);

  updateUser = (id: string, dto: { password: string }) => this.update(id, dto);
}

export const userService = new UserService();
export const userQueries = createCrudQueries('users', userService);
