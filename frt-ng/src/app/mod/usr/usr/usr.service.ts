import { Injectable } from '@angular/core';
import type { ExportColumn, ExportPayload } from '../../../cor/export';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { User, UserFilter } from './usr.type';

export const USER_QUERY_KEYS = {
  all: ['users'] as const,
  list: (params: UserFilter) => ['users', 'list', params] as const,
  detail: (id: string, isActive: boolean) => ['users', 'detail', id, isActive] as const,
};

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

@Injectable({ providedIn: 'root' })
export class UsrService extends BaseCrudService<User, UserFilter> {
  protected readonly resource = '/user';

  listUser = (params: UserFilter, signal?: AbortSignal) => this.list(params, signal);

  detailUser = (id: string, isActive = true) => this.detail(id, isActive);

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
