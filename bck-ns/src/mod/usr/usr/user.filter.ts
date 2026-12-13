import { UserRole } from '../../../../generated/prisma/enums.js';
import type { FilterConfig } from '../../../utl/filter.js';

export const USER_FILTER_CONFIG: FilterConfig = {
  stringFields: ['email'],
  exactFields: ['role'],
  enumFields: { role: Object.values(UserRole) },
  boolFields: ['is_active'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'tenant_id'],
  searchTextFields: ['email'],
  searchEnumFields: { role: Object.values(UserRole) },
  searchUuidFields: ['id', 'tenant_id'],
  orderingFields: ['id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
  defaultOrdering: '-created_at',
};
