import { Injectable } from '@nestjs/common';
import { AuthenticationContext, PasswordHasher } from '@nestjs/authentication';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import {
  attachUsersToPage,
  attachUserToDetail,
  createPersonWithUser,
  deletePersonWithUser,
  restorePersonWithUser,
  updatePersonWithUser,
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
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly auth: AuthenticationContext,
  ) {
    super({
      entityName: 'Person',
      delegate: prisma.person,
      authContext: auth,
      tenantWhere: (user) => ({
        user: {
          tenant_id: user.tenant_id,
          NOT: { role: UserRole.tenant },
        },
      }),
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
    });
  }

  listPerson = (query: PaginationQueryDto, filter?: FilterPersonDto) =>
    this.list(query, filter).then((res) => attachUsersToPage(this.prisma, res));

  detailPerson = (id: string, isActive = true) =>
    this.detail(id, isActive).then((person) =>
      attachUserToDetail(this.prisma, person),
    );

  createPerson = (dto: CreatePersonDto) =>
    createPersonWithUser(this.prisma, this.passwordHasher, this.auth, dto);

  updatePerson = (id: string, dto: UpdatePersonDto) =>
    updatePersonWithUser(this.prisma, this.passwordHasher, this.auth, id, dto);

  deletePerson = (id: string) => deletePersonWithUser(this.prisma, this.auth, id);

  restorePerson = (id: string) => restorePersonWithUser(this.prisma, this.auth, id);
}
