import type { ExportColumn, ExportPayload } from '../../../cor/export.ts';
import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { User, UserFilter } from './usr.type.ts';

const USER_EXPORT_COLUMNS: ExportColumn<User>[] = [
  { key: 'id', header: 'id' },
  { key: 'tenant_id', header: 'tenant_id' },
  { key: 'email', header: 'email' },
  { key: 'role', header: 'role' },
  { key: 'is_active', header: 'is_active' },
  { key: 'created_at', header: 'created_at' },
  { key: 'updated_at', header: 'updated_at' },
  { key: 'deleted_at', header: 'deleted_at' },
];

export class UserService extends BaseCrudService<User, UserFilter> {
  constructor() {
    super('/user');
  }

  listUser = (params: UserFilter, signal?: AbortSignal) => this.list(params, signal);

  detailUser = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);

  createUser = (dto: Partial<User>) => this.create(dto);

  updateUser = (id: string, dto: Partial<User>) => this.update(id, dto);

  deleteUser = (id: string) => this.delete(id);

  restoreUser = (id: string) => this.restore(id);

  exportUsers = (
    params: UserFilter,
    payload: ExportPayload,
    emptyMessage: string,
    limitMessage?: (max: number, total: number) => string,
  ) =>
    this.exportAll(
      params,
      payload,
      USER_EXPORT_COLUMNS,
      { rootNodeName: 'users', itemNodeName: 'user' },
      'users',
      emptyMessage,
      limitMessage,
    );
}

export const userService = new UserService();
export const userQueries = createCrudQueries('users', userService);
