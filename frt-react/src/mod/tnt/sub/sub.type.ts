import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Subscription {
  id: string;
  tenant_id: string;
  currency_id: string;
  plan_name: string;
  amount: string | number;
  status: TrafficStatus;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateSubscriptionDto {
  tenant_id: string;
  currency_id?: string;
  plan_name: string;
  amount?: number;
  status?: TrafficStatus;
  start_date?: string;
  end_date?: string | null;
}

export type UpdateSubscriptionDto = Partial<CreateSubscriptionDto>;

export interface FilterSubscriptionDto extends BaseFilterParams {
  tenant_id?: string;
  currency_id?: string;
  plan_name_starts?: string;
  plan_name_ends?: string;
  plan_name_contains?: string;
  amount_min?: number;
  amount_max?: number;
  status?: TrafficStatus;
  start_date?: string;
  start_date_from?: string;
  start_date_to?: string;
  end_date?: string;
  end_date_from?: string;
  end_date_to?: string;
}
