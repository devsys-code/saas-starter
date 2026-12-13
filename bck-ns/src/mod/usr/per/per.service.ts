import { Injectable } from '@nestjs/common';
import type { Person } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import { preparePersonCreate } from './per.util.js';
import type { CreatePersonDto, UpdatePersonDto } from './person.dto.js';
import { PERSON_FILTER_CONFIG } from './person.filter.js';

@Injectable()
export class PersonService extends BaseService<Person, CreatePersonDto, UpdatePersonDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.person as unknown as PrismaDelegate<Person>, PERSON_FILTER_CONFIG, 'Person', {
      tenantPath: ['user', 'tenant_id'],
      memberField: 'user_id',
    });
  }

  listPerson = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailPerson = (id: string, isActive = true) => this.detail(id, isActive);

  createPerson = (dto: CreatePersonDto) => this.create(dto, preparePersonCreate(this.prisma));

  updatePerson = (id: string, dto: UpdatePersonDto) => this.update(id, dto);

  deletePerson = (id: string) => this.delete(id);

  restorePerson = (id: string) => this.restore(id);
}
