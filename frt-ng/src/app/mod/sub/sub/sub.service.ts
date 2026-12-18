import { Injectable } from '@angular/core';
import { BaseCrudService } from '../../../utl/fnc/crud.service';
import type { Subscription, SubscriptionFilter } from './sub.type';

export const SUBSCRIPTION_QUERY_KEYS = {
  all: ['subscriptions'] as const,
  list: (params: SubscriptionFilter) => ['subscriptions', 'list', params] as const,
};

@Injectable({ providedIn: 'root' })
export class SubService extends BaseCrudService<Subscription, SubscriptionFilter> {
  protected readonly resource = '/subscription';

  listSubscription = (params: SubscriptionFilter, signal?: AbortSignal) => this.list(params, signal);
  detailSubscription = (id: string, isActive = true) => this.detail(id, isActive);
  createSubscription = (dto: Partial<Subscription>) => this.create(dto);
  updateSubscription = (id: string, dto: Partial<Subscription>) => this.update(id, dto);
  deleteSubscription = (id: string) => this.delete(id);
  restoreSubscription = (id: string) => this.restore(id);
}
