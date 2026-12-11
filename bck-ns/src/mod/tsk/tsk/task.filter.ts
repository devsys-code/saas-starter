import { TaskStatus } from '../../../../generated/prisma/enums.js';
import { buildGenericPrismaOrderBy, buildGenericPrismaWhere, type GenericFilterConfig } from '../../../utl/filter.js';

export const TASK_FILTER_CONFIG: GenericFilterConfig = {
  stringFields: ['title', 'description'],
  exactFields: ['status'],
  enumFields: { status: Object.values(TaskStatus) },
  boolFields: ['is_active'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id'],
  searchTextFields: ['title', 'description'],
  searchEnumFields: { status: Object.values(TaskStatus) },
  searchUuidFields: ['id'],
  orderingFields: ['id', 'title', 'description', 'status', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
  defaultOrdering: '-created_at',
};

export function buildTaskWhereFilter(params: Record<string, string | undefined>) {
  return buildGenericPrismaWhere(params, TASK_FILTER_CONFIG);
}

export function buildTaskOrderBy(ordering?: string) {
  return buildGenericPrismaOrderBy(ordering, TASK_FILTER_CONFIG);
}
