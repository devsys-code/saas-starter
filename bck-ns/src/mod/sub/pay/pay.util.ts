import { BadRequestException } from '@nestjs/common';
import { buildActiveFilter } from '../../../prisma/prisma-error.util.js';
import type { PrismaService } from '../../../prisma/prisma.service.js';
import { getTenantContext, resolveTenantScope } from '../../../utl/tenant.util.js';
import { validateActiveCurrency } from '../../fin/cur/cur.util.js';
import type { CreatePaymentDto, UpdatePaymentDto } from './payment.dto.js';

const validateSubscriptionInTenant = async (prisma: PrismaService, subscriptionId: string) => {
  const tenantId = resolveTenantScope(getTenantContext());
  const sub = await prisma.subscription.findFirst({
    where: {
      id: subscriptionId,
      ...buildActiveFilter(true),
      ...(tenantId ? { tenant_id: tenantId } : {}),
    },
  });
  if (!sub) {
    throw new BadRequestException('subscription_id: not found or inactive');
  }
  return sub;
};

export const preparePaymentCreate =
  (prisma: PrismaService) =>
  async (dto: CreatePaymentDto): Promise<Record<string, unknown>> => {
    await validateSubscriptionInTenant(prisma, dto.subscription_id);
    await validateActiveCurrency(prisma, dto.currency_id, 'currency_id', true);
    const rate = dto.exchange_rate ?? 1;
    const baseAmount = dto.base_amount ?? Number((dto.amount * rate).toFixed(2));
    return {
      subscription_id: dto.subscription_id,
      currency_id: dto.currency_id,
      amount: dto.amount,
      exchange_rate: rate,
      base_amount: baseAmount,
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.paid_at !== undefined ? { paid_at: dto.paid_at ? new Date(dto.paid_at) : null } : {}),
    };
  };

export const preparePaymentUpdate =
  (prisma: PrismaService) =>
  async (dto: UpdatePaymentDto): Promise<Record<string, unknown>> => {
    if (dto.currency_id) {
      await validateActiveCurrency(prisma, dto.currency_id, 'currency_id', true);
    }
    const data: Record<string, unknown> = {
      ...(dto.currency_id !== undefined ? { currency_id: dto.currency_id } : {}),
      ...(dto.amount !== undefined ? { amount: dto.amount } : {}),
      ...(dto.exchange_rate !== undefined ? { exchange_rate: dto.exchange_rate } : {}),
      ...(dto.base_amount !== undefined ? { base_amount: dto.base_amount } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.paid_at !== undefined ? { paid_at: dto.paid_at ? new Date(dto.paid_at) : null } : {}),
    };
    if (dto.base_amount === undefined && dto.amount !== undefined && dto.exchange_rate !== undefined) {
      data.base_amount = Number((dto.amount * dto.exchange_rate).toFixed(2));
    }
    return data;
  };
