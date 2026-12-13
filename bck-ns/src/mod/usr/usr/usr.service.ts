import { Injectable } from '@nestjs/common';
import type { User } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import type { CreateUserDto, UpdateUserDto } from './user.dto.js';
import { USER_FILTER_CONFIG } from './user.filter.js';
import { prepareUserCreate, prepareUserUpdate, validateUserDelete } from './usr.util.js';

export type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UserService extends BaseService<SafeUser, CreateUserDto, UpdateUserDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.user as unknown as PrismaDelegate<SafeUser>, USER_FILTER_CONFIG, 'User', {
      tenantPath: ['tenant_id'],
      injectTenant: true,
      omit: { password: true },
    });
  }

  listUser = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailUser = (id: string, isActive = true) => this.detail(id, isActive);

  createUser = (dto: CreateUserDto) => this.create(dto, prepareUserCreate(this.prisma));

  updateUser = (id: string, dto: UpdateUserDto) => this.update(id, dto, prepareUserUpdate);

  deleteUser = async (id: string) => {
    await validateUserDelete(this.prisma, id);
    return this.delete(id);
  };

  restoreUser = (id: string) => this.restore(id);
}
