import { BadRequestException } from '@nestjs/common';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { getTenantContext, resolveTenantScope } from '../../../utl/tenant.util.js';
import type { CreatePersonDto } from './person.dto.js';

/** Ensures the linked user exists, is active, and belongs to the current tenant. */
export const preparePersonCreate = (prisma: PrismaService) => async (dto: CreatePersonDto): Promise<Record<string, unknown>> => {
  const tenantId = resolveTenantScope(getTenantContext());
  const user = await prisma.user.findFirst({
    where: {
      id: dto.user_id,
      ...buildActiveFilter(true),
      ...(tenantId ? { tenant_id: tenantId } : {}),
    },
  });
  if (!user) {
    throw new BadRequestException('user_id: not found or inactive');
  }
  return {
    user_id: dto.user_id,
    first_name: dto.first_name,
    last_name: dto.last_name,
    ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
  };
};
