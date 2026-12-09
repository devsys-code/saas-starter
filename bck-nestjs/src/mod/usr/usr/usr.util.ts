import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { PasswordHasher } from '@nestjs/authentication';
import type { User } from '../../../../generated/prisma/client.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { WriteContext } from '../../../utl/crud.service.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';

export type SafeUser = Omit<User, 'password'> & { is_connected?: boolean };

/** Returns the subset of `userIds` that currently hold an active, non-revoked refresh token. */
export const resolveConnectedUserIds = async (
  prisma: PrismaService,
  userIds: readonly string[],
): Promise<Set<string>> => {
  const unique = [...new Set(userIds.filter(Boolean))];
  if (unique.length === 0) return new Set();
  const now = new Date();
  const tokens = await prisma.refreshToken.findMany({
    where: {
      user_id: { in: unique },
      used_at: null,
      expires_at: { gt: now },
    },
    select: { user_id: true, family_id: true },
  });
  if (tokens.length === 0) return new Set();
  const familyIds = [...new Set(tokens.map((t) => t.family_id))];
  const revoked = await prisma.refreshTokenFamilyRevoked.findMany({
    where: { family_id: { in: familyIds } },
    select: { family_id: true },
  });
  const revokedSet = new Set(revoked.map((r) => r.family_id));
  return new Set(
    tokens.filter((t) => !revokedSet.has(t.family_id)).map((t) => t.user_id),
  );
};

/** Attaches `is_connected` boolean to each user record in one batch query. */
export const attachConnectedToUsers = async <T extends { id: string }>(
  prisma: PrismaService,
  users: T[],
): Promise<Array<T & { is_connected: boolean }>> => {
  const connected = await resolveConnectedUserIds(
    prisma,
    users.map((u) => u.id),
  );
  return users.map((u) => ({ ...u, is_connected: connected.has(u.id) }));
};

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
