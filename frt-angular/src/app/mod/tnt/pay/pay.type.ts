import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

export interface Payment extends BaseRecord {
  subscription_id: string;
  currency_id: string;
  amount: string | number;
  exchange_rate: string | number;
  base_amount: string | number;
  status: TrafficStatus;
  paid_at: string | null;
}

export interface PaymentWrite {
  subscription_id: string;
  currency_id?: string;
  amount: number;
  exchange_rate?: number;
  status?: TrafficStatus;
  paid_at?: string | null;
}
