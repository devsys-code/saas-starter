import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Payment {
  id: string;
  subscription_id: string;
  currency_id: string;
  amount: string | number;
  exchange_rate: string | number;
  base_amount: string | number;
  status: TrafficStatus;
  paid_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePaymentDto {
  subscription_id: string;
  currency_id?: string;
  amount: number;
  exchange_rate?: number;
  status?: TrafficStatus;
  paid_at?: string | null;
}

export type UpdatePaymentDto = Partial<CreatePaymentDto>;

export interface FilterPaymentDto extends BaseFilterParams {
  subscription_id?: string;
  currency_id?: string;
  amount_min?: number;
  amount_max?: number;
  base_amount_min?: number;
  base_amount_max?: number;
  status?: TrafficStatus;
  paid_at?: string;
  paid_at_from?: string;
  paid_at_to?: string;
}
