import type { PrismaService } from '../../../prisma/prisma.service.js';
import {
  assertActiveCurrencies,
  resolveBaseCurrencyId,
} from '../../fin/cur/cur.util.js';

/** Normalizes `country_code` and fills default reference/local currency IDs from the base currency. */
export const prepareTenantCreate = async (
  prisma: PrismaService,
  raw: Record<string, unknown>,
): Promise<Record<string, unknown>> => {
  const countryCode =
    typeof raw.country_code === 'string'
      ? raw.country_code.trim().toUpperCase()
      : 'US';
  let refId = raw.reference_currency_id as string | undefined;
  let curId = raw.currency_id as string | undefined;
  if (!refId || !curId) {
    const baseId = await resolveBaseCurrencyId(prisma);
    refId ??= baseId;
    curId ??= baseId;
  }
  return {
    ...raw,
    country_code: countryCode,
    reference_currency_id: refId,
    currency_id: curId,
  };
};

/** Ensures `reference_currency_id` and `currency_id` point to active currencies. */
export const validateTenantCurrencies = (
  prisma: PrismaService,
  data: Record<string, unknown>,
): Promise<void> =>
  assertActiveCurrencies(prisma, [
    data.reference_currency_id as string | undefined,
    data.currency_id as string | undefined,
  ]);
