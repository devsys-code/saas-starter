import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Tenant, TenantWrite } from './tnt.type';

@Injectable({ providedIn: 'root' })
export class TenantService extends CrudApi<Tenant, TenantWrite, Partial<TenantWrite>> {
  constructor() {
    super('tenant');
  }
}
