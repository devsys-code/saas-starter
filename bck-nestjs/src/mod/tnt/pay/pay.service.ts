import { Injectable } from '@nestjs/common';
import type { Payment } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import { validateSubscriptionCurrency } from '../../fin/cur/cur.util.js';
import {
  mapPaymentDates,
  preparePaymentCreate,
  syncTenantByPayment,
} from './pay.util.js';
import {
  CreatePaymentDto,
  FilterPaymentDto,
  UpdatePaymentDto,
} from './payment.dto.js';

@Injectable()
export class PayService extends BaseCrudService<Payment, FilterPaymentDto> {
  constructor(prisma: PrismaService) {
    super({
      entityName: 'Payment',
      modelName: 'payment',
      prisma,
      delegate: prisma.payment,
      idFields: ['subscription_id', 'currency_id'],
      stringFields: [],
      exactFields: ['status'],
      numberFields: ['amount', 'base_amount'],
      dateFields: ['paid_at'],
      orderFields: [
        'id',
        'subscription_id',
        'currency_id',
        'amount',
        'exchange_rate',
        'base_amount',
        'status',
        'paid_at',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: (raw) => preparePaymentCreate(prisma, raw),
      transformUpdate: mapPaymentDates,
      validateWrite: (data) =>
        validateSubscriptionCurrency(prisma, data.currency_id as string | undefined),
      afterWrite: syncTenantByPayment,
    });
  }

  listPayment = (query: PaginationQueryDto, filter?: FilterPaymentDto) =>
    this.list(query, filter);

  detailPayment = (id: string, isActive = true) => this.detail(id, isActive);

  createPayment = (dto: CreatePaymentDto) => this.create(dto);

  updatePayment = (id: string, dto: UpdatePaymentDto) => this.update(id, dto);

  deletePayment = (id: string) => this.delete(id);

  restorePayment = (id: string) => this.restore(id);
}
