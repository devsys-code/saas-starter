import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { WriteContext } from '../../../utl/crud.service.js';

/** Normalizes currency payload fields (uppercase trimmed ISO code). */
export const normalizeCurrency = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(typeof raw.code === 'string'
    ? { code: raw.code.trim().toUpperCase() }
    : {}),
});

/** Ensures at most one active currency is flagged as the base currency. */
export const validateCurrencyWrite = async (
  prisma: PrismaService,
  data: Record<string, unknown>,
  ctx: WriteContext,
): Promise<void> => {
  if (data.is_base !== true) return;
  const existingBase = await prisma.currency.findFirst({
    where: {
      is_base: true,
      is_active: true,
      ...(ctx.id ? { id: { not: ctx.id } } : {}),
    },
    select: { id: true },
  });
  if (existingBase) {
    throw new ConflictException('Only one active base currency is allowed');
  }
};

/** Returns the active base currency ID or throws 400 if none is configured. */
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

/** Validates that every non-empty currency ID in `rawIds` references an active currency. */
export const assertActiveCurrencies = async (
  prisma: PrismaService,
  rawIds: readonly (string | undefined | null)[],
): Promise<void> => {
  const ids = [...new Set(rawIds.filter((id): id is string => Boolean(id)))];
  if (ids.length === 0) return;
  const count = await prisma.currency.count({
    where: { id: { in: ids }, is_active: true },
  });
  if (count !== ids.length) {
    throw new BadRequestException('Invalid relation reference');
  }
};

/** Validates that a currency exists, is active, and allows subscriptions/payments. */
export const validateSubscriptionCurrency = async (
  prisma: PrismaService,
  currencyId: string | undefined,
): Promise<void> => {
  if (!currencyId) return;
  const currency = await prisma.currency.findFirst({
    where: { id: currencyId, is_active: true },
    select: { id: true, allows_subscription: true, code: true },
  });
  if (!currency) {
    throw new BadRequestException('Invalid relation reference');
  }
  if (!currency.allows_subscription) {
    throw new BadRequestException(
      `Currency ${currency.code} is not allowed for subscriptions or payments`,
    );
  }
};
