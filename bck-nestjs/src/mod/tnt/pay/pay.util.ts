import type { Payment } from '../../../../generated/prisma/client.js';
import { TrafficStatus } from '../../../../generated/prisma/enums.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { PrismaTx } from '../../../utl/crud.service.js';
import { resolveBaseCurrencyId } from '../../fin/cur/cur.util.js';
import { resolveLatestExchangeRate } from '../../fin/fxr/fxr.util.js';

/** Syncs parent subscription and tenant active status when a payment reaches green/red. */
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

/** Parses `paid_at` ISO string into a `Date` instance on payment payloads. */
export const mapPaymentDates = (
  raw: Record<string, unknown>,
): Record<string, unknown> => ({
  ...raw,
  ...(raw.paid_at ? { paid_at: new Date(raw.paid_at as string) } : {}),
});

/** Fills default `currency_id`, `exchange_rate`, and `base_amount` on payment creation. */
export const preparePaymentCreate = async (
  prisma: PrismaService,
  raw: Record<string, unknown>,
): Promise<Record<string, unknown>> => {
  const mapped = mapPaymentDates(raw);
  const baseId = await resolveBaseCurrencyId(prisma);
  const currencyId = (mapped.currency_id as string | undefined) ?? baseId;
  const paidAt = (mapped.paid_at as Date | undefined) ?? new Date();

  let exchangeRate = mapped.exchange_rate as number | undefined;
  if (exchangeRate === undefined) {
    const resolved = await resolveLatestExchangeRate(
      prisma,
      currencyId,
      baseId,
      paidAt,
    );
    exchangeRate = Number(resolved.rate);
  }

  const amount = Number(mapped.amount ?? 0);
  const baseAmount = Number((amount * exchangeRate).toFixed(2));

  return {
    ...mapped,
    currency_id: currencyId,
    exchange_rate: exchangeRate,
    base_amount: baseAmount,
  };
};
