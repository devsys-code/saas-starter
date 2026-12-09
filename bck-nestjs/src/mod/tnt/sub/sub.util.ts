import type { Subscription } from '../../../../generated/prisma/client.js';
import { TrafficStatus } from '../../../../generated/prisma/enums.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { PrismaTx } from '../../../utl/crud.service.js';
import { resolveBaseCurrencyId } from '../../fin/cur/cur.util.js';

/** Propagates subscription red/green status changes to the owning tenant. */
export const syncTenantBySubscription = async (
  tx: PrismaTx,
  record: Subscription,
  raw: Record<string, unknown>,
): Promise<void> => {
  // Solo sincroniza el tenant cuando el status viene en el payload; editar otros
  // campos (p. ej. plan_name) no debe re-activar un tenant suspendido/borrado.
  const status = raw.status as TrafficStatus | undefined;
  if (status === TrafficStatus.red) {
    await tx.tenant.update({
      where: { id: record.tenant_id },
      data: { is_active: false, deleted_at: new Date() },
    });
  } else if (status === TrafficStatus.green) {
    await tx.tenant.update({
      where: { id: record.tenant_id },
      data: { is_active: true, deleted_at: null },
    });
  }
};

/** Converts `start_date` and `end_date` ISO strings to `Date` objects. */
export const mapSubscriptionDates = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(raw.start_date
    ? { start_date: new Date(raw.start_date as string) }
    : {}),
  ...(raw.end_date ? { end_date: new Date(raw.end_date as string) } : {}),
});

/** Normalizes dates and defaults `currency_id` to the active base currency on create. */
export const prepareSubscriptionCreate = async (
  prisma: PrismaService,
  raw: Record<string, unknown>,
): Promise<Record<string, unknown>> => ({
  ...mapSubscriptionDates(raw),
  currency_id:
    (raw.currency_id as string | undefined) ??
    (await resolveBaseCurrencyId(prisma)),
});
