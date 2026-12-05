import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Payment {
  id: string;
  subscription_id: string;
  amount: string | number;
  currency: string;
  status: TrafficStatus;
  paid_at: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePaymentDto {
  subscription_id: string;
  amount: number;
  currency?: string;
  status?: TrafficStatus;
  paid_at?: string | null;
}

export type UpdatePaymentDto = Partial<CreatePaymentDto>;

export interface FilterPaymentDto extends BaseFilterParams {
  subscription_id?: string;
  amount_min?: number;
  amount_max?: number;
  currency_starts?: string;
  currency_ends?: string;
  currency_contains?: string;
  status?: TrafficStatus;
  paid_at?: string;
  paid_at_from?: string;
  paid_at_to?: string;
}
