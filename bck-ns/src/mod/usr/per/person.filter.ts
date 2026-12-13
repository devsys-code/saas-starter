import type { FilterConfig } from '../../../utl/filter.js';

export const PERSON_FILTER_CONFIG: FilterConfig = {
  stringFields: ['first_name', 'last_name', 'phone'],
  boolFields: ['is_active'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'user_id'],
  searchTextFields: ['first_name', 'last_name', 'phone'],
  searchUuidFields: ['id', 'user_id'],
  orderingFields: ['id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
  defaultOrdering: '-created_at',
};
