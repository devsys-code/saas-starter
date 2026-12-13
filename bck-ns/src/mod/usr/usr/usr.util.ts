import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { hashPassword } from '../../../utl/security.util.js';
import { getTenantContext, resolveTenantScope } from '../../../utl/tenant.util.js';
import type { CreateUserDto, UpdateUserDto } from './user.dto.js';

/** Validates target tenant, prevents non-global role escalation, and hashes password. */
export const prepareUserCreate = (prisma: PrismaService) => async (dto: CreateUserDto): Promise<Record<string, unknown>> => {
  const ctx = getTenantContext();
  const targetTenantId = ctx?.role === 'tenant' ? (dto.tenant_id ?? ctx.tenantId) : ctx?.tenantId;
  if (ctx && ctx.role !== 'tenant' && dto.role === 'tenant') {
    throw new ForbiddenException('Only global tenant role can assign tenant role');
  }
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
    email: dto.email.trim().toLowerCase(),
    password: hashPassword(dto.password),
    ...(dto.role !== undefined ? { role: dto.role } : {}),
  };
};

/** Prevents non-global role escalation and hashes password when updated. */
export const prepareUserUpdate = (dto: UpdateUserDto): Record<string, unknown> => {
  const ctx = getTenantContext();
  if (ctx && ctx.role !== 'tenant' && dto.role === 'tenant') {
    throw new ForbiddenException('Only global tenant role can assign tenant role');
  }
  return {
    ...(dto.email !== undefined ? { email: dto.email.trim().toLowerCase() } : {}),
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
