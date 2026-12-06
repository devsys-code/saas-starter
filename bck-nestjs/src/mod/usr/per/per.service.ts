import { Injectable } from '@nestjs/common';
import { AuthenticationContext } from '@nestjs/authentication';
import type { Person } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import { assertUserInTenant, isTenantRole } from '../../../utl/tenant-ref.util.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  CreatePersonDto,
  FilterPersonDto,
  UpdatePersonDto,
} from './person.dto.js';

@Injectable()
export class PerService extends BaseCrudService<Person, FilterPersonDto> {
  constructor(prisma: PrismaService, authContext: AuthenticationContext) {
    super({
      entityName: 'Person',
      delegate: prisma.person,
      authContext,
      tenantWhere: (user) => ({ user: { tenant_id: user.tenant_id } }),
      stringFields: ['first_name', 'last_name', 'phone'],
      idFields: ['user_id'],
      orderFields: ['id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
      // admin/member solo pueden vincular personas a usuarios de su propio tenant.
      validateWrite: async (data, { user }) => {
        if (typeof data.user_id !== 'string' || !user || isTenantRole(user.role)) return;
        await assertUserInTenant(prisma, data.user_id, user.tenant_id, 'Person', true);
      },
    });
  }

  listPerson = (query: PaginationQueryDto, filter?: FilterPersonDto) =>
    this.list(query, filter);

  detailPerson = (id: string, isActive = true) => this.detail(id, isActive);

  createPerson = (dto: CreatePersonDto) => this.create(dto);

  updatePerson = (id: string, dto: UpdatePersonDto) => this.update(id, dto);

  deletePerson = (id: string) => this.delete(id);

  restorePerson = (id: string) => this.restore(id);
}
