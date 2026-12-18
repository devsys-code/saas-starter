import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { getTenantContext, resolveTenantScope } from '../../../utl/tenant.util.js';
import {
  assertCanAssignRole,
  createUserRecord,
  prepareAdminUserUpdate,
  resolveAndValidateUserTenant,
  validateUserDelete,
} from '../usr/usr.util.js';
import type { CreatePersonDto, UpdatePersonDto } from './person.dto.js';

type PrismaClientLike = PrismaService | Prisma.TransactionClient;

export const PERSON_SAFE_USER_INCLUDE = {
  user: {
    omit: { password: true },
  },
} as const;

type PersonWithUser = {
  user?: {
    id?: string;
    tenant_id?: string;
    email?: string;
    role?: string;
    is_active?: boolean;
  } | null;
  [key: string]: unknown;
};

/** Flattens nested user fields onto the person payload as user_* properties. */
export const flattenPersonUser = <T extends PersonWithUser>(record: T) => {
  const { user, ...person } = record;
  return {
    ...person,
    user_tenant_id: user?.tenant_id ?? null,
    user_email: user?.email ?? null,
    user_role: user?.role ?? null,
    user_is_active: user?.is_active ?? null,
  };
};

export interface PersonRecordInput {
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
}

/** Creates a person record inside an existing Prisma client or transaction. */
export const createPersonRecord = (db: PrismaClientLike, dto: PersonRecordInput) =>
  db.person.create({
    data: {
      id: uuidv7(),
      user_id: dto.user_id,
      first_name: dto.first_name.trim(),
      last_name: dto.last_name.trim(),
      phone: dto.phone ?? null,
    },
  });

/** Creates a user and its linked person in a single transaction. */
export const createPersonWithUser = async (prisma: PrismaService, dto: CreatePersonDto) => {
  const ctx = getTenantContext();
  assertCanAssignRole(ctx, dto.role);
  const tenantId = await resolveAndValidateUserTenant(prisma, dto.tenant_id);
  if (!tenantId) {
    throw new BadRequestException('tenant_id is required');
  }

  return prisma.$transaction(async (tx) => {
    const user = await createUserRecord(tx, {
      tenant_id: tenantId,
      email: dto.email,
      password: dto.password,
      role: dto.role,
    });
    const person = await createPersonRecord(tx, {
      user_id: user.id,
      first_name: dto.first_name,
      last_name: dto.last_name,
      phone: dto.phone,
    });
    const { password: _password, ...safeUser } = user;
    return flattenPersonUser({ ...person, user: safeUser });
  });
};

/** Updates person fields and optionally linked user fields in a single transaction. */
export const updatePersonWithUser = async (prisma: PrismaService, id: string, dto: UpdatePersonDto) => {
  const ctx = getTenantContext();
  const scopeTenant = resolveTenantScope(ctx);
  const existing = await prisma.person.findFirst({
    where: {
      id,
      ...buildActiveFilter(true),
      ...(scopeTenant ? { user: { tenant_id: scopeTenant } } : {}),
    },
  });
  if (!existing) {
    throw new NotFoundException('Person not found');
  }
  if (ctx?.role === 'member') {
    if (existing.user_id !== ctx.userId) {
      throw new ForbiddenException('You can only update your own person record');
    }
    if (dto.email !== undefined || dto.password !== undefined || dto.role !== undefined) {
      throw new ForbiddenException('Only admins can update user email, role, or password from person management');
    }
  }

  const personData: Record<string, unknown> = {
    ...(dto.first_name !== undefined ? { first_name: dto.first_name.trim() } : {}),
    ...(dto.last_name !== undefined ? { last_name: dto.last_name.trim() } : {}),
    ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
  };
  const hasUserUpdates = dto.email !== undefined || dto.password !== undefined || dto.role !== undefined;

  return prisma.$transaction(async (tx) => {
    if (hasUserUpdates) {
      const userData = await prepareAdminUserUpdate(tx, existing.user_id, {
        email: dto.email,
        password: dto.password,
        role: dto.role,
      });
      if (Object.keys(userData).length > 0) {
        await tx.user.update({ where: { id: existing.user_id }, data: userData });
      }
    }
    const updated = await tx.person.update({
      where: { id },
      data: personData,
      include: PERSON_SAFE_USER_INCLUDE,
    });
    return flattenPersonUser(updated);
  });
};

/** Soft-deletes a person and its linked user after validating admin constraints. */
export const deletePersonWithUser = async (prisma: PrismaService, id: string) => {
  const scopeTenant = resolveTenantScope(getTenantContext());
  const existing = await prisma.person.findFirst({
    where: {
      id,
      ...buildActiveFilter(true),
      ...(scopeTenant ? { user: { tenant_id: scopeTenant } } : {}),
    },
  });
  if (!existing) {
    throw new NotFoundException('Person not found');
  }
  await validateUserDelete(prisma, existing.user_id);

  const now = new Date();
  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: existing.user_id },
      data: { is_active: false, deleted_at: now },
    });
    const deleted = await tx.person.update({
      where: { id },
      data: { is_active: false, deleted_at: now },
      include: PERSON_SAFE_USER_INCLUDE,
    });
    return flattenPersonUser(deleted);
  });
};

/** Restores a soft-deleted person and its linked user. */
export const restorePersonWithUser = async (prisma: PrismaService, id: string) => {
  const scopeTenant = resolveTenantScope(getTenantContext());
  const existing = await prisma.person.findFirst({
    where: {
      id,
      ...buildActiveFilter(false),
      ...(scopeTenant ? { user: { tenant_id: scopeTenant } } : {}),
    },
  });
  if (!existing) {
    throw new NotFoundException('Person not found');
  }

  return prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: existing.user_id },
      data: { is_active: true, deleted_at: null },
    });
    const restored = await tx.person.update({
      where: { id },
      data: { is_active: true, deleted_at: null },
      include: PERSON_SAFE_USER_INCLUDE,
    });
    return flattenPersonUser(restored);
  });
};
