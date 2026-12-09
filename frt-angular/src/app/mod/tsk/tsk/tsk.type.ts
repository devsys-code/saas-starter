import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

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

export interface Task extends BaseRecord {
  tenant_id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  price: string | number;
  status: TrafficStatus;
  due_date: string | null;
}

export interface TaskWrite {
  tenant_id?: string;
  user_id?: string | null;
  title: string;
  description?: string | null;
  price?: number;
  status?: TrafficStatus;
  due_date?: string | null;
}
