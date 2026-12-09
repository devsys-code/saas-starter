import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { WriteContext } from '../../../utl/crud.service.js';
import { assertUserInTenant, isTenantRole } from '../../../utl/tenant-ref.util.js';

/** Converts `due_date` ISO string into a `Date` instance on task payloads. */
export const mapTaskDates = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(raw.due_date ? { due_date: new Date(raw.due_date as string) } : {}),
});

/** user_id debe pertenecer al mismo tenant que la tarea. */
export const validateTaskRefs = async (
  prisma: PrismaService,
  data: Record<string, unknown>,
  { user, isCreate, id }: WriteContext,
): Promise<void> => {
  if (data.user_id === undefined && data.tenant_id === undefined) return;

  let tenantId =
    (data.tenant_id as string | undefined) ??
    (user && !isTenantRole(user.role) ? user.tenant_id : undefined);
  let userId = data.user_id as string | null | undefined;

  if (!isCreate && (tenantId === undefined || userId === undefined)) {
    const current = await prisma.task.findFirst({
      where: { id },
      select: { tenant_id: true, user_id: true },
    });
    if (!current) return;
    tenantId ??= current.tenant_id;
    if (userId === undefined) userId = current.user_id;
  }

  if (userId && tenantId) {
    await assertUserInTenant(prisma, userId, tenantId, 'Task');
  }
};
