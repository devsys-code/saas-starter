import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { AuthenticationContext, PasswordHasher } from '@nestjs/authentication';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';
import type { UpdateUserDto } from './user.dto.js';

export const mapUserPassword = async (
  raw: Record<string, unknown>,
  hasher: PasswordHasher,
) => ({
  ...raw,
  ...(typeof raw.password === 'string'
    ? { password: await hasher.hash(raw.password) }
    : {}),
});

export const userSelect = {
  id: true,
  tenant_id: true,
  email: true,
  role: true,
  is_active: true,
  created_at: true,
  updated_at: true,
  deleted_at: true,
} as const;

export const assertSelfUserUpdate = (
  auth: AuthenticationContext,
  id: string,
  dto: UpdateUserDto,
): void => {
  const caller = auth.user;
  if (!caller) throw new UnauthorizedException();
  if (id !== caller.id) {
    throw new ForbiddenException('You can only update your own user');
  }
  if (dto.role !== undefined && dto.role !== caller.role && !isTenantRole(caller.role)) {
    throw new ForbiddenException('You cannot change your own role');
  }
};

/** Usuario activo cuyo tenant también está activo (el rol global `tenant` no depende de su tenant). */
export const activeUserWhere = {
  is_active: true,
  deleted_at: null,
  OR: [
    { role: 'tenant' as const },
    { tenant: { is_active: true, deleted_at: null } },
  ],
};
