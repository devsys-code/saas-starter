import { Injectable } from '@nestjs/common';
import type { Person } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import {
  createPersonWithUser,
  deletePersonWithUser,
  flattenPersonUser,
  PERSON_SAFE_USER_INCLUDE,
  restorePersonWithUser,
  updatePersonWithUser,
} from './per.util.js';
import type { CreatePersonDto, UpdatePersonDto } from './person.dto.js';
import { PERSON_FILTER_CONFIG } from './person.filter.js';

@Injectable()
export class PersonService extends BaseService<Person, CreatePersonDto, UpdatePersonDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.person as unknown as PrismaDelegate<Person>, PERSON_FILTER_CONFIG, 'Person', {
      tenantPath: ['user', 'tenant_id'],
      memberField: 'user_id',
      include: PERSON_SAFE_USER_INCLUDE,
    });
  }

  listPerson = async (query: Record<string, unknown>, filter?: FilterConfig) => {
    const res = await this.list(query, filter);
    return {
      ...res,
      results: res.results.map((row) => flattenPersonUser(row as Person)),
    };
  };

  detailPerson = async (id: string, isActive = true) => {
    const item = await this.detail(id, isActive);
    return flattenPersonUser(item as Person);
  };

  createPerson = (dto: CreatePersonDto) => createPersonWithUser(this.prisma, dto);

  updatePerson = (id: string, dto: UpdatePersonDto) => updatePersonWithUser(this.prisma, id, dto);

  deletePerson = (id: string) => deletePersonWithUser(this.prisma, id);

  restorePerson = (id: string) => restorePersonWithUser(this.prisma, id);
}
