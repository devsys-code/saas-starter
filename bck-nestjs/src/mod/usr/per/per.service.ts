import { Injectable } from '@nestjs/common';
import { AuthenticationContext, PasswordHasher } from '@nestjs/authentication';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  attachConnectedToPersons,
  flattenPerson,
  getPersonTenantWhere,
  personSelect,
  syncPersonUserActive,
  transformPersonCreate,
  transformPersonUpdate,
  writePersonUserTx,
  type PersonWithUser,
} from './per.util.js';
import {
  CreatePersonDto,
  FilterPersonDto,
  UpdatePersonDto,
} from './person.dto.js';

@Injectable()
export class PerService extends BaseCrudService<PersonWithUser, FilterPersonDto> {
  constructor(
    prisma: PrismaService,
    passwordHasher: PasswordHasher,
    auth: AuthenticationContext,
  ) {
    super({
      entityName: 'Person',
      modelName: 'person',
      delegate: prisma.person,
      prisma,
      authContext: auth,
      tenantWhere: getPersonTenantWhere,
      select: { ...personSelect },
      mapResult: flattenPerson,
      mapResults: (rows) => attachConnectedToPersons(prisma, rows),
      stringFields: ['first_name', 'last_name', 'phone'],
      idFields: ['user_id'],
      orderFields: [
        'id',
        'user_id',
        'first_name',
        'last_name',
        'phone',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: transformPersonCreate,
      transformUpdate: transformPersonUpdate,
      beforeWriteTx: (tx, data, ctx) =>
        writePersonUserTx(tx, data, ctx, passwordHasher),
      afterDelete: (tx, record) => syncPersonUserActive(tx, record.user_id, false),
      afterRestore: (tx, record) => syncPersonUserActive(tx, record.user_id, true),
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
