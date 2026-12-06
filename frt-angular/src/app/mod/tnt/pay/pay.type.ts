import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

export interface Payment extends BaseRecord {
  subscription_id: string;
  amount: string | number;
  currency: string;
  status: TrafficStatus;
  paid_at: string | null;
}

export interface PaymentWrite {
  subscription_id: string;
  amount: number;
  currency?: string;
  status?: TrafficStatus;
  paid_at?: string | null;
}
