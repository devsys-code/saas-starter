import { BadRequestException, ConflictException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { WriteContext } from '../../../utl/crud.service.js';

export const normalizeCurrency = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(typeof raw.code === 'string'
    ? { code: raw.code.trim().toUpperCase() }
    : {}),
});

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
