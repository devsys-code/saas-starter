import { Injectable } from '@nestjs/common';
import type { Subscription } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseCrudService } from '../../../utl/crud.service.js';
import type { PaginationQueryDto } from '../../../utl/table.util.js';
import { validateSubscriptionCurrency } from '../../fin/cur/cur.util.js';
import {
  mapSubscriptionDates,
  prepareSubscriptionCreate,
  syncTenantBySubscription,
} from './sub.util.js';
import {
  CreateSubscriptionDto,
  FilterSubscriptionDto,
  UpdateSubscriptionDto,
} from './subscription.dto.js';

@Injectable()
export class SubService extends BaseCrudService<
  Subscription,
  FilterSubscriptionDto
> {
  constructor(prisma: PrismaService) {
    super({
      entityName: 'Subscription',
      modelName: 'subscription',
      prisma,
      delegate: prisma.subscription,
      idFields: ['tenant_id', 'currency_id'],
      stringFields: ['plan_name'],
      numberFields: ['amount'],
      exactFields: ['status'],
      dateFields: ['start_date', 'end_date'],
      orderFields: [
        'id',
        'tenant_id',
        'currency_id',
        'plan_name',
        'amount',
        'status',
        'start_date',
        'end_date',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
      ],
      transformCreate: (raw) => prepareSubscriptionCreate(prisma, raw),
      transformUpdate: mapSubscriptionDates,
      validateWrite: (data) =>
        validateSubscriptionCurrency(prisma, data.currency_id as string | undefined),
      afterWrite: syncTenantBySubscription,
    });
  }

  listSubscription = (query: PaginationQueryDto, filter?: FilterSubscriptionDto) =>
    this.list(query, filter);

  detailSubscription = (id: string, isActive = true) =>
    this.detail(id, isActive);

  createSubscription = (dto: CreateSubscriptionDto) => this.create(dto);

  updateSubscription = (id: string, dto: UpdateSubscriptionDto) =>
    this.update(id, dto);

  deleteSubscription = (id: string) => this.delete(id);

  restoreSubscription = (id: string) => this.restore(id);
}
