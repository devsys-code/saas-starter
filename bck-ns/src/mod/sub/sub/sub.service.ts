import { Injectable } from '@nestjs/common';
import type { Subscription } from '../../../../generated/prisma/client.js';
import { PrismaService } from '../../../prisma/prisma.service.js';
import { BaseService, type PrismaDelegate } from '../../../utl/crud.service.js';
import type { FilterConfig } from '../../../utl/filter.js';
import { prepareSubscriptionCreate, prepareSubscriptionUpdate } from './sub.util.js';
import type { CreateSubscriptionDto, UpdateSubscriptionDto } from './subscription.dto.js';
import { SUBSCRIPTION_FILTER_CONFIG } from './subscription.filter.js';

@Injectable()
export class SubscriptionService extends BaseService<Subscription, CreateSubscriptionDto, UpdateSubscriptionDto> {
  constructor(private readonly prisma: PrismaService) {
    super(prisma.subscription as unknown as PrismaDelegate<Subscription>, SUBSCRIPTION_FILTER_CONFIG, 'Subscription', {
      tenantPath: ['tenant_id'],
      injectTenant: true,
    });
  }

  listSubscription = (query: Record<string, unknown>, filter?: FilterConfig) => this.list(query, filter);

  detailSubscription = (id: string, isActive = true) => this.detail(id, isActive);

  createSubscription = (dto: CreateSubscriptionDto) => this.create(dto, prepareSubscriptionCreate(this.prisma));

  updateSubscription = (id: string, dto: UpdateSubscriptionDto) => this.update(id, dto, prepareSubscriptionUpdate(this.prisma));

  deleteSubscription = (id: string) => this.delete(id);

  restoreSubscription = (id: string) => this.restore(id);
}
