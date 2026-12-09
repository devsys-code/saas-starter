import { BadRequestException } from '@nestjs/common';
import { UserRole } from '../../generated/prisma/enums.js';
import type { PrismaService } from '../prisma/prisma.service.js';

/**
 * Verifica que `userId` pertenezca a `tenantId` antes de usarlo como FK.
 * Evita que un registro de un tenant apunte a usuarios de otro tenant.
 */
export const assertUserInTenant = async (
  prisma: PrismaService,
  userId: string,
  tenantId: string,
  entity: string,
  excludeTenantRole = false,
): Promise<void> => {
  const found = await prisma.user.count({
    where: {
      id: userId,
      tenant_id: tenantId,
      deleted_at: null,
      ...(excludeTenantRole ? { NOT: { role: UserRole.tenant } } : {}),
    },
  });
  if (found === 0) {
    throw new BadRequestException(`Invalid relation reference for ${entity}`);
  }
};

/** Returns `true` when the role is the global `tenant` super-role. */
export const isTenantRole = (role?: UserRole | null): boolean =>
  role === UserRole.tenant;
