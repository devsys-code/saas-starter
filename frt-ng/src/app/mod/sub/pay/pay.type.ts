import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Payment extends BaseEntity {
  subscription_id?: string;
  currency_id?: string;
  amount?: number | string;
  exchange_rate?: number | string;
  base_amount?: number | string;
  status?: 'red' | 'yellow' | 'green';
  paid_at?: string | null;
}

export interface PaymentFilter extends BaseListParams {
  subscription_id?: string;
  status?: string;
}
