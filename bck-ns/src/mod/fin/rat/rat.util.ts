import { BadRequestException } from '@nestjs/common';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { validateActiveCurrency } from '../cur/cur.util.js';
import type { CreateExchangeRateDto, UpdateExchangeRateDto } from './exchange-rate.dto.js';

export const prepareExchangeRateCreate =
  (prisma: PrismaService) =>
  async (dto: CreateExchangeRateDto): Promise<Record<string, unknown>> => {
    if (dto.from_currency_id === dto.to_currency_id) {
      throw new BadRequestException('to_currency_id: must be different from from_currency_id');
    }
    await validateActiveCurrency(prisma, dto.from_currency_id, 'from_currency_id');
    await validateActiveCurrency(prisma, dto.to_currency_id, 'to_currency_id');
    return {
      from_currency_id: dto.from_currency_id,
      to_currency_id: dto.to_currency_id,
      rate: dto.rate,
      effective_at: new Date(dto.effective_at),
      ...(dto.source !== undefined ? { source: dto.source } : {}),
    };
  };

export const prepareExchangeRateUpdate =
  (prisma: PrismaService) =>
  async (dto: UpdateExchangeRateDto): Promise<Record<string, unknown>> => {
    if (dto.from_currency_id && dto.to_currency_id && dto.from_currency_id === dto.to_currency_id) {
      throw new BadRequestException('to_currency_id: must be different from from_currency_id');
    }
    if (dto.from_currency_id) {
      await validateActiveCurrency(prisma, dto.from_currency_id, 'from_currency_id');
    }
    if (dto.to_currency_id) {
      await validateActiveCurrency(prisma, dto.to_currency_id, 'to_currency_id');
    }
    return {
      ...(dto.from_currency_id !== undefined ? { from_currency_id: dto.from_currency_id } : {}),
      ...(dto.to_currency_id !== undefined ? { to_currency_id: dto.to_currency_id } : {}),
      ...(dto.rate !== undefined ? { rate: dto.rate } : {}),
      ...(dto.effective_at !== undefined ? { effective_at: new Date(dto.effective_at) } : {}),
      ...(dto.source !== undefined ? { source: dto.source } : {}),
    };
  };
