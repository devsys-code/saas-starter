import type { BaseRecord, TrafficStatus } from '../../../cor/ser/models';

export interface Task extends BaseRecord {
  tenant_id: string;
  user_id: string | null;
  title: string;
  description: string | null;
  status: TrafficStatus;
  due_date: string | null;
}

export interface TaskWrite {
  tenant_id?: string;
  user_id?: string | null;
  title: string;
  description?: string | null;
  status?: TrafficStatus;
  due_date?: string | null;
}
