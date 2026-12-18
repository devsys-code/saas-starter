import { Injectable } from '@angular/core';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { User, UserFilter } from './usr.type';

export const USER_QUERY_KEYS = {
  all: ['users'] as const,
  detail: (id: string, isActive: boolean) => ['users', 'detail', id, isActive] as const,
};

@Injectable({ providedIn: 'root' })
export class UsrService extends BaseCrudService<User, UserFilter> {
  protected readonly resource = '/user';

  detailUser = (id: string, isActive = true) => this.detail(id, isActive);

  updateUser = (id: string, dto: { password: string }) => this.update(id, dto);
}
