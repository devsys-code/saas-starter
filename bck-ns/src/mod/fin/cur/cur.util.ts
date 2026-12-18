import { BadRequestException } from '@nestjs/common';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import type { CreateCurrencyDto, UpdateCurrencyDto } from './currency.dto.js';

export const validateActiveCurrency = async (
  prisma: PrismaService,
  currencyId: string,
  fieldName = 'currency_id',
  requireSubscription = false,
) => {
  const currency = await prisma.currency.findFirst({
    where: { id: currencyId, ...buildActiveFilter(true) },
  });
  if (!currency) {
    throw new BadRequestException(`${fieldName}: not found or inactive`);
  }
  if (requireSubscription && !currency.allows_subscription) {
    throw new BadRequestException(`${fieldName}: currency does not allow subscriptions or payments`);
  }
  return currency;
};

export const prepareCurrencyCreate = (dto: CreateCurrencyDto): Record<string, unknown> => ({
  code: dto.code.trim().toUpperCase(),
  name: dto.name.trim(),
  symbol: dto.symbol.trim(),
  ...(dto.decimals !== undefined ? { decimals: dto.decimals } : {}),
  ...(dto.is_base !== undefined ? { is_base: dto.is_base } : {}),
  ...(dto.allows_subscription !== undefined ? { allows_subscription: dto.allows_subscription } : {}),
});

export const prepareCurrencyUpdate = (dto: UpdateCurrencyDto): Record<string, unknown> => ({
  ...(dto.code !== undefined ? { code: dto.code.trim().toUpperCase() } : {}),
  ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
  ...(dto.symbol !== undefined ? { symbol: dto.symbol.trim() } : {}),
  ...(dto.decimals !== undefined ? { decimals: dto.decimals } : {}),
  ...(dto.is_base !== undefined ? { is_base: dto.is_base } : {}),
  ...(dto.allows_subscription !== undefined ? { allows_subscription: dto.allows_subscription } : {}),
});
