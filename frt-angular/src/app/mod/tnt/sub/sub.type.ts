import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

export interface Subscription extends BaseRecord {
  tenant_id: string;
  currency_id: string;
  plan_name: string;
  amount: string | number;
  status: TrafficStatus;
  start_date: string;
  end_date: string | null;
}

export interface SubscriptionWrite {
  tenant_id?: string;
  currency_id?: string;
  plan_name: string;
  amount?: number;
  status?: TrafficStatus;
  start_date?: string | null;
  end_date?: string | null;
}
