import type { Payment } from '../../../../generated/prisma/client.js';
import { TrafficStatus } from '../../../../generated/prisma/enums.js';
import type { PrismaTx } from '../../../utl/crud.service.js';

export const syncTenantByPayment = async (
  tx: PrismaTx,
  record: Payment,
  raw: Record<string, unknown>,
): Promise<void> => {
  const status = (raw.status as TrafficStatus | undefined) ?? record.status;
  if (status === TrafficStatus.green) {
    const subscription = await tx.subscription.update({
      where: { id: record.subscription_id },
      data: { status: TrafficStatus.green, is_active: true, deleted_at: null },
    });
    await tx.tenant.update({
      where: { id: subscription.tenant_id },
      data: { is_active: true, deleted_at: null },
    });
  } else if (status === TrafficStatus.red) {
    const subscription = await tx.subscription.update({
      where: { id: record.subscription_id },
      data: { status: TrafficStatus.red },
    });
    await tx.tenant.update({
      where: { id: subscription.tenant_id },
      data: { is_active: false, deleted_at: new Date() },
    });
  }
};

export const mapPaymentDates = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(raw.paid_at ? { paid_at: new Date(raw.paid_at as string) } : {}),
});
