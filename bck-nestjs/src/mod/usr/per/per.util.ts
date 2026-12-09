import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type { PasswordHasher } from '@nestjs/authentication';
import type { Person } from '../../../../generated/prisma/client.js';
import { UserRole } from '../../../../generated/prisma/enums.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { AuthUser } from '../../uth/uth/uth.provider.js';
import type { PrismaTx, WriteContext } from '../../../utl/crud.service.js';
import { isTenantRole } from '../../../utl/tenant-ref.util.js';
import { resolveConnectedUserIds } from '../usr/usr.util.js';

export type PersonWithUser = Person & {
  user?: { email: string; role: UserRole; tenant_id: string };
  email?: string;
  role?: UserRole;
  tenant_id?: string;
  is_connected?: boolean;
};

/** Prisma projection returning person columns plus summary user fields. */
export const personSelect = {
  id: true,
  user_id: true,
  first_name: true,
  last_name: true,
  phone: true,
  is_active: true,
  created_at: true,
  updated_at: true,
  deleted_at: true,
  user: {
    select: {
      email: true,
      role: true,
      tenant_id: true,
    },
  },
} as const;

/** Builds the Prisma `where` clause scoping non-`tenant` callers to their own tenant. */
export const getPersonTenantWhere = (user: AuthUser): Record<string, unknown> => ({
  user: {
    tenant_id: user.tenant_id,
    NOT: { role: UserRole.tenant },
  },
});

/** Flattens nested `user.{email, role, tenant_id}` onto the Person response object. */
export const flattenPerson = (row: PersonWithUser): PersonWithUser => {
  if (!row.user) return row;
  const { user, ...person } = row;
  return {
    ...person,
    email: user.email,
    role: user.role,
    tenant_id: user.tenant_id,
  };
};

/** Attaches `is_connected` status for each person's linked user in one batch query. */
export const attachConnectedToPersons = async (
  prisma: PrismaService,
  rows: PersonWithUser[],
): Promise<PersonWithUser[]> => {
  const connected = await resolveConnectedUserIds(
    prisma,
    rows.map((r) => r.user_id),
  );
  return rows.map((r) => ({ ...r, is_connected: connected.has(r.user_id) }));
};

/** Strips user fields and trims person text fields before `Person` creation. */
export const transformPersonCreate = (
  raw: Record<string, unknown>,
): Record<string, unknown> => ({
  first_name: typeof raw.first_name === 'string' ? raw.first_name.trim() : raw.first_name,
  last_name: typeof raw.last_name === 'string' ? raw.last_name.trim() : raw.last_name,
  phone: raw.phone ?? null,
  is_active: raw.is_active ?? true,
});

/** Strips user fields and trims provided person text fields before `Person` update. */
export const transformPersonUpdate = (
  raw: Record<string, unknown>,
): Record<string, unknown> => ({
  ...(raw.first_name !== undefined
    ? { first_name: typeof raw.first_name === 'string' ? raw.first_name.trim() : raw.first_name }
    : {}),
  ...(raw.last_name !== undefined
    ? { last_name: typeof raw.last_name === 'string' ? raw.last_name.trim() : raw.last_name }
    : {}),
  ...(raw.phone !== undefined ? { phone: raw.phone } : {}),
});

/** Atomically creates or updates the paired `User` inside the `Person` write transaction. */
export const writePersonUserTx = async (
  tx: PrismaTx,
  data: Record<string, unknown>,
  ctx: WriteContext & { rawDto: Record<string, unknown> },
  hasher: PasswordHasher,
): Promise<Record<string, unknown>> => {
  const caller = ctx.user;
  if (!caller) throw new UnauthorizedException();

  const { rawDto } = ctx;
  const requestedRole = rawDto.role as UserRole | undefined;
  if (requestedRole === UserRole.tenant && !isTenantRole(caller.role)) {
    throw new ForbiddenException('Only tenant role can assign the tenant role');
  }

  if (ctx.isCreate) {
    const tenantId = isTenantRole(caller.role)
      ? (rawDto.tenant_id as string | undefined)
      : caller.tenant_id;
    if (!tenantId) {
      throw new BadRequestException('tenant_id is required');
    }
    const passwordHash = await hasher.hash(
      typeof rawDto.password === 'string' ? rawDto.password : '',
    );
    const createdUser = await tx.user.create({
      data: {
        tenant_id: tenantId,
        email: typeof rawDto.email === 'string' ? rawDto.email.trim() : '',
        password: passwordHash,
        role: requestedRole ?? UserRole.member,
      },
      select: { id: true },
    });
    return { ...data, user_id: createdUser.id };
  }

  const userData: Record<string, unknown> = {};
  if (typeof rawDto.email === 'string') userData.email = rawDto.email.trim();
  if (requestedRole !== undefined) userData.role = requestedRole;
  if (typeof rawDto.password === 'string') {
    userData.password = await hasher.hash(rawDto.password);
  }

  if (Object.keys(userData).length > 0 && ctx.id) {
    const scope = isTenantRole(caller.role) ? {} : getPersonTenantWhere(caller);
    const existing = await tx.person.findFirst({
      where: { id: ctx.id, deleted_at: null, ...scope },
      select: { user_id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Person #${ctx.id} not found`);
    }
    await tx.user.update({
      where: { id: existing.user_id },
      data: userData,
    });
  }

  return data;
};

/** Mirrors `Person` soft-delete or restore state onto the linked `User` record. */
export const syncPersonUserActive = async (
  tx: PrismaTx,
  userId: string,
  isActive: boolean,
): Promise<void> => {
  await tx.user.update({
    where: { id: userId },
    data: { is_active: isActive, deleted_at: isActive ? null : new Date() },
  });
};
