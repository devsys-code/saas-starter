import { Injectable } from '@nestjs/common';
import type { Tenant } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import type { CreateTenantDto, UpdateTenantDto } from './tenant.dto.js';
import { TENANT_FILTER_CONFIG } from './tenant.filter.js';
import { createTenantWithOwner, prepareTenantUpdate } from './tnt.util.js';

@Injectable()
export class TenantService extends BaseService<Tenant, CreateTenantDto, UpdateTenantDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.tenant as unknown as PrismaDelegate<Tenant>, TENANT_FILTER_CONFIG, 'Tenant');
  }

  listTenant = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailTenant = (id: string, isActive = true) => this.detail(id, isActive);

  createTenant = (dto: CreateTenantDto) => createTenantWithOwner(this.prisma, dto);

  updateTenant = (id: string, dto: UpdateTenantDto) => this.update(id, dto, prepareTenantUpdate);

  deleteTenant = (id: string) => this.delete(id);

  restoreTenant = (id: string) => this.restore(id);
}
