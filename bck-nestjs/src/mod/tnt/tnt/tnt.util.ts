import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';

export const resolveBaseCurrencyId = async (
  prisma: PrismaService,
): Promise<string> => {
  const base = await prisma.currency.findFirst({
    where: { is_base: true, is_active: true },
    select: { id: true },
  });
  if (!base) {
    throw new BadRequestException('No active base currency configured');
  }
  return base.id;
};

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

export const validateTenantCurrencies = async (
  prisma: PrismaService,
  data: Record<string, unknown>,
): Promise<void> => {
  const ids = [
    ...new Set(
      [data.reference_currency_id, data.currency_id].filter(
        Boolean,
      ) as string[],
    ),
  ];
  if (ids.length === 0) return;
  const count = await prisma.currency.count({
    where: { id: { in: ids }, is_active: true },
  });
  if (count !== ids.length) {
    throw new BadRequestException('Invalid relation reference');
  }
};
