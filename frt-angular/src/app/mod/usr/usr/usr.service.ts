import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { UserRecord, UserWrite } from './usr.type';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = new CrudApi<UserRecord, never, Partial<UserWrite>>('user');

  detail = (id: string, isActive = true) => this.api.detail(id, isActive);

  update = (id: string, payload: Partial<UserWrite>) => this.api.update(id, payload);
}
