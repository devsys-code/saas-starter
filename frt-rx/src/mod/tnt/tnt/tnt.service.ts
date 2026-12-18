import type { ExportColumn, ExportPayload } from '../../../cor/export.ts';
import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { Tenant, TenantFilter } from './tnt.type.ts';

const TENANT_EXPORT_COLUMNS: ExportColumn<Tenant>[] = [
  { key: 'id', header: 'id' },
  { key: 'name', header: 'name' },
  { key: 'slug', header: 'slug' },
  { key: 'country_code', header: 'country_code' },
  { key: 'reference_currency_id', header: 'reference_currency_id' },
  { key: 'currency_id', header: 'currency_id' },
  { key: 'is_active', header: 'is_active' },
  { key: 'created_at', header: 'created_at' },
  { key: 'updated_at', header: 'updated_at' },
  { key: 'deleted_at', header: 'deleted_at' },
];

export class TenantService extends BaseCrudService<Tenant, TenantFilter> {
  constructor() {
    super('/tenant');
  }

  listTenant = (params: TenantFilter, signal?: AbortSignal) => this.list(params, signal);

  detailTenant = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);

  createTenant = (dto: Partial<Tenant>) => this.create(dto);

  updateTenant = (id: string, dto: Partial<Tenant>) => this.update(id, dto);

  deleteTenant = (id: string) => this.delete(id);

  restoreTenant = (id: string) => this.restore(id);

  exportTenants = (
    params: TenantFilter,
    payload: ExportPayload,
    emptyMessage: string,
    limitMessage?: (max: number, total: number) => string,
  ) =>
    this.exportAll(
      params,
      payload,
      TENANT_EXPORT_COLUMNS,
      { rootNodeName: 'tenants', itemNodeName: 'tenant' },
      'tenants',
      emptyMessage,
      limitMessage,
    );
}

export const tenantService = new TenantService();
export const tenantQueries = createCrudQueries('tenants', tenantService);
