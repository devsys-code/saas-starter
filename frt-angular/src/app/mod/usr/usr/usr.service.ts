import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { UserRecord, UserWrite } from './usr.type';

@Injectable({ providedIn: 'root' })
export class UserService extends CrudApi<UserRecord, UserWrite, Partial<UserWrite>> {
  constructor() {
    super('user');
  }
}
