import { Injectable } from '@nestjs/common';
import type { Tenant } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  CreateTenantDto,
  FilterTenantDto,
  UpdateTenantDto,
} from './tenant.dto.js';
import { prepareTenantCreate, validateTenantCurrencies } from './tnt.util.js';

@Injectable()
export class TntService extends BaseCrudService<Tenant, FilterTenantDto> {
  constructor(prisma: PrismaService) {
    super({
      entityName: 'Tenant',
      delegate: prisma.tenant,
      stringFields: ['name'],
      idFields: ['reference_currency_id', 'currency_id'],
      exactFields: ['slug', 'country_code'],
      orderFields: [
        'id',
        'name',
        'slug',
        'country_code',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: (raw) => prepareTenantCreate(prisma, raw),
      transformUpdate: (raw) =>
        typeof raw.country_code === 'string'
          ? { ...raw, country_code: raw.country_code.trim().toUpperCase() }
          : raw,
      validateWrite: (data) => validateTenantCurrencies(prisma, data),
    });
  }

  listTenant = (query: PaginationQueryDto, filter?: FilterTenantDto) =>
    this.list(query, filter);

  detailTenant = (id: string, isActive = true) => this.detail(id, isActive);

  createTenant = (dto: CreateTenantDto) => this.create(dto);

  updateTenant = (id: string, dto: UpdateTenantDto) => this.update(id, dto);

  deleteTenant = (id: string) => this.delete(id);

  restoreTenant = (id: string) => this.restore(id);
}
