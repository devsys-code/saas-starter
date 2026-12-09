import { Injectable } from '@nestjs/common';
import {
  AuthenticationContext,
  PasswordHasher,
} from '@nestjs/authentication';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import { FilterUserDto, UpdateUserDto } from './user.dto.js';
import {
  attachConnectedToUsers,
  mapUserPassword,
  type SafeUser,
  userSelect,
  validateUserWrite,
} from './usr.util.js';

@Injectable()
export class UsrService extends BaseCrudService<SafeUser, FilterUserDto> {
  constructor(
    prisma: PrismaService,
    passwordHasher: PasswordHasher,
    auth: AuthenticationContext,
  ) {
    super({
      entityName: 'User',
      delegate: prisma.user,
      authContext: auth,
      tenantScope: true,
      // admin/member/viewer no ven ni modifican usuarios con rol global `tenant`.
      tenantWhere: (user) => ({
        tenant_id: user.tenant_id,
        NOT: { role: UserRole.tenant },
      }),
      stringFields: ['email'],
      idFields: ['tenant_id'],
      exactFields: ['role'],
      orderFields: ['id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
      select: { ...userSelect },
      mapResults: (rows) => attachConnectedToUsers(prisma, rows),
      transformCreate: (raw) => mapUserPassword(raw, passwordHasher),
      transformUpdate: (raw) => mapUserPassword(raw, passwordHasher),
      validateWrite: validateUserWrite,
    });
  }

  detailUser = (id: string, isActive = true) => this.detail(id, isActive);

  updateUser = (id: string, dto: UpdateUserDto) => this.update(id, dto);
}
