import { createCrudService } from '../../../shr/utl/crud.service.ts';
import type { CreateTenantDto, Tenant, UpdateTenantDto } from './tnt.type.ts';

const base = createCrudService<Tenant, CreateTenantDto, UpdateTenantDto>('/tenant');

export const tenantService = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) => base.list(params, signal),

  detail: (id: string, isActive = true, signal?: AbortSignal) =>
    base.detail(id, isActive, signal),

  create: (payload: CreateTenantDto) => base.create(payload),

  update: (id: string, payload: UpdateTenantDto) => base.update(id, payload),

  remove: (id: string) => base.remove(id),

  restore: (id: string) => base.restore(id),
};
