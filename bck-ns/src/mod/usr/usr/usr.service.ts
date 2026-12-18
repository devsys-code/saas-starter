import { Injectable } from '@nestjs/common';
import type { User } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import type { UpdateUserDto } from './user.dto.js';
import { USER_FILTER_CONFIG } from './user.filter.js';
import { assertSelfUserAccess, prepareSelfPasswordUpdate, validateUserDelete } from './usr.util.js';

export type SafeUser = Omit<User, 'password'>;

@Injectable()
export class UserService extends BaseService<SafeUser, never, UpdateUserDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.user as unknown as PrismaDelegate<SafeUser>, USER_FILTER_CONFIG, 'User', {
      tenantPath: ['tenant_id'],
      memberField: 'id',
      injectTenant: true,
      omit: { password: true },
    });
  }

  listUser = (query: PaginationQueryDto & Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailUser = (id: string, isActive = true) => {
    assertSelfUserAccess(id);
    return this.detail(id, isActive);
  };

  updateUser = (id: string, dto: UpdateUserDto) => {
    assertSelfUserAccess(id);
    return this.update(id, dto, prepareSelfPasswordUpdate);
  };

  deleteUser = async (id: string) => {
    await validateUserDelete(this.prisma, id);
    return this.delete(id);
  };
}
