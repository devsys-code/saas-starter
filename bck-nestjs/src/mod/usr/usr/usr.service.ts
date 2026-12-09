import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import {
  AuthenticationContext,
  PasswordHasher,
} from '@nestjs/authentication';
import type { User } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import { CreateUserDto, FilterUserDto, UpdateUserDto } from './user.dto.js';
import { mapUserPassword, userSelect } from './usr.util.js';

type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UsrService extends BaseCrudService<SafeUser, FilterUserDto> {
  constructor(
    prisma: PrismaService,
    passwordHasher: PasswordHasher,
    private readonly auth: AuthenticationContext,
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
      transformCreate: (raw) => mapUserPassword(raw, passwordHasher),
      transformUpdate: (raw) => mapUserPassword(raw, passwordHasher),
      validateWrite: (data, { user }) => {
        if (data.role === UserRole.tenant && !isTenantRole(user?.role)) {
          throw new ForbiddenException('Only tenant role can assign the tenant role');
        }
      },
    });
  }

  listUser = (query: PaginationQueryDto, filter?: FilterUserDto) =>
    this.list(query, filter);

  detailUser = (id: string, isActive = true) => this.detail(id, isActive);

  createUser = (dto: CreateUserDto) => this.create(dto);

  updateUser = (id: string, dto: UpdateUserDto) => {
    const caller = this.auth.user;
    if (!caller) throw new UnauthorizedException();
    if (id !== caller.id) {
      throw new ForbiddenException('You can only update your own user');
    }
    if (dto.role !== undefined && dto.role !== caller.role && !isTenantRole(caller.role)) {
      throw new ForbiddenException('You cannot change your own role');
    }
    return this.update(id, dto);
  };

  deleteUser = (id: string) => this.delete(id);

  restoreUser = (id: string) => this.restore(id);
}
