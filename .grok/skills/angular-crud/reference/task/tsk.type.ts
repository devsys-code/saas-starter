import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export const TASK_STATUS = {
  RED: 'red',
  YELLOW: 'yellow',
  GREEN: 'green',
} as const;

export type TaskStatus = (typeof TASK_STATUS)[keyof typeof TASK_STATUS];

export interface Task extends BaseEntity {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
}

export interface TaskFilter extends BaseListParams {
  status?: TaskStatus | '';
}
