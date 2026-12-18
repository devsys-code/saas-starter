import { Injectable } from '@nestjs/common';
import type { Payment } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import { preparePaymentCreate, preparePaymentUpdate } from './pay.util.js';
import type { CreatePaymentDto, UpdatePaymentDto } from './payment.dto.js';
import { PAYMENT_FILTER_CONFIG } from './payment.filter.js';

@Injectable()
export class PaymentService extends BaseService<Payment, CreatePaymentDto, UpdatePaymentDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.payment as unknown as PrismaDelegate<Payment>, PAYMENT_FILTER_CONFIG, 'Payment', {
      tenantPath: ['subscription', 'tenant_id'],
    });
  }

  listPayment = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailPayment = (id: string, isActive = true) => this.detail(id, isActive);

  createPayment = (dto: CreatePaymentDto) => this.create(dto, preparePaymentCreate(this.prisma));

  updatePayment = (id: string, dto: UpdatePaymentDto) => this.update(id, dto, preparePaymentUpdate(this.prisma));

  deletePayment = (id: string) => this.delete(id);

  restorePayment = (id: string) => this.restore(id);
}
