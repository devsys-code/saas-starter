import { Injectable } from '@angular/core';
import { CrudApi } from '../../../shr/api/crud-api';
import type { Subscription, SubscriptionWrite } from './sub.type';

@Injectable({ providedIn: 'root' })
export class SubscriptionService extends CrudApi<Subscription, SubscriptionWrite, Partial<SubscriptionWrite>> {
  constructor() {
    super('subscription');
  }
}
