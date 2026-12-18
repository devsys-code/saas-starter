import { createCrudQueries } from '../../../utl/fnc/crud.query.ts';
import { BaseCrudService } from '../../../utl/fnc/crud.service.ts';
import type { Subscription, SubscriptionFilter } from './sub.type.ts';

export class SubscriptionService extends BaseCrudService<Subscription, SubscriptionFilter> {
  constructor() {
    super('/subscription');
  }

  listSubscription = (params: SubscriptionFilter, signal?: AbortSignal) => this.list(params, signal);
  detailSubscription = (id: string, isActive = true, signal?: AbortSignal) => this.detail(id, isActive, signal);
  createSubscription = (dto: Partial<Subscription>) => this.create(dto);
  updateSubscription = (id: string, dto: Partial<Subscription>) => this.update(id, dto);
  deleteSubscription = (id: string) => this.delete(id);
  restoreSubscription = (id: string) => this.restore(id);
}

export const subscriptionService = new SubscriptionService();
export const subscriptionQueries = createCrudQueries('subscriptions', subscriptionService);
