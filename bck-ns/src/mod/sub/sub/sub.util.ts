import type { PrismaService } from '../../../prisma/prisma.service.js';
import { validateActiveCurrency } from '../../fin/cur/cur.util.js';
import type { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto.js';

export const prepareSubscriptionCreate =
  (prisma: PrismaService) =>
  async (dto: CreateSubscriptionDto): Promise<Record<string, unknown>> => {
    await validateActiveCurrency(prisma, dto.currency_id, 'currency_id', true);
    return {
      ...(dto.tenant_id !== undefined ? { tenant_id: dto.tenant_id } : {}),
      currency_id: dto.currency_id,
      plan_name: dto.plan_name.trim(),
      ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      start_date: new Date(dto.start_date),
      ...(dto.end_date !== undefined ? { end_date: dto.end_date ? new Date(dto.end_date) : null } : {}),
    };
  };

export const prepareSubscriptionUpdate =
  (prisma: PrismaService) =>
  async (dto: UpdateSubscriptionDto): Promise<Record<string, unknown>> => {
    if (dto.currency_id) {
      await validateActiveCurrency(prisma, dto.currency_id, 'currency_id', true);
    }
    return {
      ...(dto.currency_id !== undefined ? { currency_id: dto.currency_id } : {}),
      ...(dto.plan_name !== undefined ? { plan_name: dto.plan_name.trim() } : {}),
      ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.start_date !== undefined ? { start_date: new Date(dto.start_date) } : {}),
      ...(dto.end_date !== undefined ? { end_date: dto.end_date ? new Date(dto.end_date) : null } : {}),
    };
  };
