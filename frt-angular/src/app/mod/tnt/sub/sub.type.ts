import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

export interface Subscription extends BaseRecord {
  tenant_id: string;
  plan_name: string;
  status: TrafficStatus;
  start_date: string;
  end_date: string | null;
}

export interface SubscriptionWrite {
  tenant_id?: string;
  plan_name: string;
  status?: TrafficStatus;
  start_date?: string | null;
  end_date?: string | null;
}
