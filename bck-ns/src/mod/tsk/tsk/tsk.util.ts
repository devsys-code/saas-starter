import type { PrismaService } from '../../../prisma/prisma.service.js';
import { getTenantContext, resolveTenantScope, validateUserInTenant } from '../../../utl/tenant.util.js';
import type { CreateTaskDto, UpdateTaskDto } from './task.dto.js';

/** Validates that an assigned user_id is active and belongs to the target tenant on task creation. */
export const prepareTaskCreate =
  (prisma: PrismaService) =>
  async (dto: CreateTaskDto): Promise<Record<string, unknown>> => {
    const ctx = getTenantContext();
    const targetTenantId =
      ctx?.role === 'tenant' ? (dto.tenant_id ?? ctx.requestedTenantId ?? ctx.tenantId) : ctx?.tenantId;
    if (dto.user_id) {
      await validateUserInTenant(prisma, dto.user_id, targetTenantId);
    }
    return {
      ...(dto.tenant_id !== undefined ? { tenant_id: dto.tenant_id } : {}),
      ...(dto.user_id !== undefined ? { user_id: dto.user_id } : {}),
      title: dto.title,
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.price !== undefined ? { price: dto.price } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.due_date !== undefined ? { due_date: dto.due_date ? new Date(dto.due_date) : null } : {}),
    };
  };

/** Validates that an assigned user_id is active and belongs to the resolved tenant on task update. */
export const prepareTaskUpdate =
  (prisma: PrismaService) =>
  async (dto: UpdateTaskDto): Promise<Record<string, unknown>> => {
    const tenantId = resolveTenantScope(getTenantContext());
    if (dto.user_id) {
      await validateUserInTenant(prisma, dto.user_id, tenantId);
    }
    return {
      ...(dto.user_id !== undefined ? { user_id: dto.user_id } : {}),
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.price !== undefined ? { price: dto.price } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.due_date !== undefined ? { due_date: dto.due_date ? new Date(dto.due_date) : null } : {}),
    };
  };
