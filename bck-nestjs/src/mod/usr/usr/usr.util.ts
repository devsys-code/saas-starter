import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { PasswordHasher } from '@nestjs/authentication';
import { UserRole } from '../../../../generated/prisma/enums.js';
import type { WriteContext } from '../../../utl/crud.service.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';

/** Hashes `password` when present in a user create/update payload. */
export const mapUserPassword = async (
  raw: Record<string, unknown>,
  hasher: PasswordHasher,
) => ({
  ...raw,
  ...(typeof raw.password === 'string'
    ? { password: await hasher.hash(raw.password) }
    : {}),
});

/** Public-safe `User` projection excluding `password`. */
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

/** Enforces `tenant`-role assignment rules and restricts user updates to the caller's own ID. */
export const validateUserWrite = (
  data: Record<string, unknown>,
  { user, isCreate, id }: WriteContext,
): void => {
  if (data.role === UserRole.tenant && !isTenantRole(user?.role)) {
    throw new ForbiddenException('Only tenant role can assign the tenant role');
  }
  if (isCreate) return;
  if (!user) throw new UnauthorizedException();
  if (id !== user.id) {
    throw new ForbiddenException('You can only update your own user');
  }
  if (
    data.role !== undefined &&
    data.role !== user.role &&
    !isTenantRole(user.role)
  ) {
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
