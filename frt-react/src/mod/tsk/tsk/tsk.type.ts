import type { TrafficStatus } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface TaskTenantPricing {
  refSymbol: string;
  refCode: string;
  refDecimals: number;
  localSymbol?: string;
  localCode?: string;
  localDecimals?: number;
  rate?: number;
}

export type TaskPricingMap = Record<string, TaskTenantPricing>;

export interface Task {
  id: string;
  tenant_id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  price: string | number;
  status: TrafficStatus;
  due_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateTaskDto {
  tenant_id?: string;
  user_id?: string | null;
  title: string;
  description?: string | null;
  price?: number;
  status?: TrafficStatus;
  due_date?: string | null;
}

export type UpdateTaskDto = Partial<CreateTaskDto>;

export interface FilterTaskDto extends BaseFilterParams {
  tenant_id?: string;
  user_id?: string;
  title_starts?: string;
  title_ends?: string;
  title_contains?: string;
  description_starts?: string;
  description_ends?: string;
  description_contains?: string;
  status?: TrafficStatus;
  price_min?: number;
  price_max?: number;
  due_date?: string;
  due_date_from?: string;
  due_date_to?: string;
}
