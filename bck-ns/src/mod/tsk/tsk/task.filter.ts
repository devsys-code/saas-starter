import { TaskStatus } from '../../../../generated/prisma/enums.js';
import { buildOrderBy, buildWhere, type FilterConfig } from '../../../utl/filter.js';

export const TASK_FILTER_CONFIG: FilterConfig = {
  stringFields: ['title', 'description'],
  exactFields: ['status'],
  enumFields: { status: Object.values(TaskStatus) },
  boolFields: ['is_active'],
  numberFields: ['price'],
  dateFields: ['due_date', 'created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'tenant_id', 'user_id'],
  searchTextFields: ['title', 'description'],
  searchEnumFields: { status: Object.values(TaskStatus) },
  searchUuidFields: ['id', 'tenant_id', 'user_id'],
  orderingFields: ['id', 'tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
  defaultOrdering: '-created_at',
};

export function buildTaskWhereFilter(params: Record<string, string | undefined>) {
  return buildWhere(params, TASK_FILTER_CONFIG);
}

export function buildTaskOrderBy(ordering?: string) {
  return buildOrderBy(ordering, TASK_FILTER_CONFIG);
}
