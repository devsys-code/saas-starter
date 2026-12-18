import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Subscription extends BaseEntity {
  tenant_id?: string;
  currency_id?: string;
  plan_name?: string;
  amount?: number | string;
  status?: 'red' | 'yellow' | 'green';
  start_date?: string;
  end_date?: string | null;
}

export interface SubscriptionFilter extends BaseListParams {
  status?: string;
  plan_name?: string;
}
