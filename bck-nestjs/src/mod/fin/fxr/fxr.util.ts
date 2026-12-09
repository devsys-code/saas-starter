import { BadRequestException, NotFoundException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { WriteContext } from '../../../utl/crud.service.js';

export const mapExchangeRateDates = (raw: Record<string, unknown>) => ({
  ...raw,
  ...(raw.effective_at
    ? { effective_at: new Date(raw.effective_at as string) }
    : {}),
});

export const validateExchangeRateWrite = async (
  prisma: PrismaService,
  data: Record<string, unknown>,
  ctx: WriteContext,
): Promise<void> => {
  let fromId = data.from_currency_id as string | undefined;
  let toId = data.to_currency_id as string | undefined;

  if ((!fromId || !toId) && ctx.id) {
    const existing = await prisma.exchangeRate.findUnique({
      where: { id: ctx.id },
      select: { from_currency_id: true, to_currency_id: true },
    });
    if (existing) {
      fromId ??= existing.from_currency_id;
      toId ??= existing.to_currency_id;
    }
  }

  if (fromId && toId && fromId === toId) {
    throw new BadRequestException(
      'from_currency_id and to_currency_id must be different',
    );
  }

  const rate = data.rate as number | undefined;
  if (rate !== undefined && rate <= 0) {
    throw new BadRequestException('rate must be greater than 0');
  }

  const ids = [...new Set([fromId, toId].filter(Boolean) as string[])];
  if (ids.length > 0) {
    const found = await prisma.currency.count({
      where: { id: { in: ids }, is_active: true },
    });
    if (found !== ids.length) {
      throw new BadRequestException('Invalid relation reference');
    }
  }
};

export const resolveLatestExchangeRate = async (
  prisma: PrismaService,
  fromCurrencyId: string,
  toCurrencyId: string,
  at?: Date,
) => {
  const effectiveAt = at ?? new Date();
  if (fromCurrencyId === toCurrencyId) {
    return {
      id: fromCurrencyId,
      from_currency_id: fromCurrencyId,
      to_currency_id: toCurrencyId,
      rate: '1',
      effective_at: effectiveAt.toISOString(),
      source: 'identity',
      is_active: true,
      created_at: effectiveAt.toISOString(),
      updated_at: effectiveAt.toISOString(),
      deleted_at: null,
    };
  }

  const direct = await prisma.exchangeRate.findFirst({
    where: {
      from_currency_id: fromCurrencyId,
      to_currency_id: toCurrencyId,
      is_active: true,
      effective_at: { lte: effectiveAt },
    },
    orderBy: { effective_at: 'desc' },
  });

  if (!direct) {
    throw new NotFoundException('No active exchange rate found for the pair');
  }
  return direct;
};
