import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { v7 as uuidv7 } from 'uuid';
import type { Prisma } from '../../../../generated/prisma/client.js';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { hashPassword } from '../../../utl/security.util.js';
import { getTenantContext, resolveTenantScope, type TenantContext } from '../../../utl/tenant.util.js';
import type { CreateUserDto, UpdateUserDto } from './user.dto.js';

type PrismaClientLike = PrismaService | Prisma.TransactionClient;

/** Normalizes an email address for persistence and lookup. */
export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

/** Prevents non-global users from assigning the global tenant role. */
export const assertCanAssignRole = (ctx: TenantContext | undefined, role?: string): void => {
  if (ctx && ctx.role !== 'tenant' && role === 'tenant') {
    throw new ForbiddenException('Only global tenant role can assign tenant role');
  }
};

/** Ensures the authenticated user is only accessing or updating their own user record. */
export const assertSelfUserAccess = (id: string): void => {
  const ctx = getTenantContext();
  if (ctx && ctx.userId !== id) {
    throw new ForbiddenException('You can only access or update your own user');
  }
};

/** Resolves and validates the target tenant for user creation. */
export const resolveAndValidateUserTenant = async (
  prisma: PrismaService,
  requestedTenantId?: string,
): Promise<string | undefined> => {
  const ctx = getTenantContext();
  const targetTenantId =
    ctx?.role === 'tenant' ? (requestedTenantId ?? ctx.requestedTenantId ?? ctx.tenantId) : ctx?.tenantId;
  if (targetTenantId) {
    const tenant = await prisma.tenant.findFirst({
      where: { id: targetTenantId, ...buildActiveFilter(true) },
    });
    if (!tenant) {
      throw new BadRequestException('tenant_id: not found or inactive');
    }
  }
  return targetTenantId;
};

/** Validates target tenant, prevents non-global role escalation, and hashes password. */
export const prepareUserCreate = (prisma: PrismaService) => async (dto: CreateUserDto): Promise<Record<string, unknown>> => {
  const ctx = getTenantContext();
  const targetTenantId = ctx?.role === 'tenant' ? (dto.tenant_id ?? ctx.tenantId) : ctx?.tenantId;
  assertCanAssignRole(ctx, dto.role);
  if (targetTenantId) {
    const tenant = await prisma.tenant.findFirst({
      where: { id: targetTenantId, ...buildActiveFilter(true) },
    });
    if (!tenant) {
      throw new BadRequestException('tenant_id: not found or inactive');
    }
  }
  return {
    ...(targetTenantId ? { tenant_id: targetTenantId } : {}),
    email: normalizeEmail(dto.email),
    password: hashPassword(dto.password),
    ...(dto.role !== undefined ? { role: dto.role } : {}),
  };
};

/** Creates a user record inside an existing Prisma client or transaction. */
export const createUserRecord = (db: PrismaClientLike, dto: CreateUserDto & { tenant_id: string }) =>
  db.user.create({
    data: {
      id: uuidv7(),
      tenant_id: dto.tenant_id,
      email: normalizeEmail(dto.email),
      password: hashPassword(dto.password),
      ...(dto.role !== undefined ? { role: dto.role } : {}),
    },
  });

/** Prepares self-service password update for the authenticated user. */
export const prepareSelfPasswordUpdate = (dto: UpdateUserDto): Record<string, unknown> => ({
  ...(dto.password !== undefined ? { password: hashPassword(dto.password) } : {}),
});

/** Prepares user fields update from Person management (email, password, role). */
export const prepareAdminUserUpdate = async (
  prisma: PrismaClientLike,
  userId: string,
  dto: { email?: string; password?: string; role?: string },
): Promise<Record<string, unknown>> => {
  const ctx = getTenantContext();
  assertCanAssignRole(ctx, dto.role);
  if (dto.role !== undefined && dto.role !== 'admin') {
    const current = await prisma.user.findFirst({
      where: { id: userId, ...buildActiveFilter(true) },
    });
    if (current?.role === 'admin') {
      const otherAdmins = await prisma.user.count({
        where: {
          tenant_id: current.tenant_id,
          role: 'admin',
          ...buildActiveFilter(true),
          id: { not: current.id },
        },
      });
      if (otherAdmins === 0) {
        throw new BadRequestException('Cannot demote the last active admin of the tenant');
      }
    }
  }
  return {
    ...(dto.email !== undefined ? { email: normalizeEmail(dto.email) } : {}),
    ...(dto.password !== undefined ? { password: hashPassword(dto.password) } : {}),
    ...(dto.role !== undefined ? { role: dto.role } : {}),
  };
};

/** Prevents self-deletion and deleting the last active admin of a tenant. */
export const validateUserDelete = async (prisma: PrismaService, id: string): Promise<void> => {
  const ctx = getTenantContext();
  if (ctx && ctx.userId === id) {
    throw new ForbiddenException('You cannot delete your own user');
  }
  const scopeTenant = resolveTenantScope(ctx);
  const target = await prisma.user.findFirst({
    where: {
      id,
      ...buildActiveFilter(true),
      ...(scopeTenant ? { tenant_id: scopeTenant } : {}),
    },
  });
  if (!target) {
    throw new NotFoundException('User not found');
  }
  if (target.role === 'admin') {
    const otherAdmins = await prisma.user.count({
      where: {
        tenant_id: target.tenant_id,
        role: 'admin',
        ...buildActiveFilter(true),
        id: { not: target.id },
      },
    });
    if (otherAdmins === 0) {
      throw new BadRequestException('Cannot delete the last active admin of the tenant');
    }
  }
};
