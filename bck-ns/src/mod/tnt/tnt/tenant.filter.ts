import type { FilterConfig } from '../../../utl/filter.js';

export const TENANT_FILTER_CONFIG: FilterConfig = {
  stringFields: ['name', 'slug'],
  exactFields: ['slug'],
  boolFields: ['is_active'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id'],
  searchTextFields: ['name', 'slug'],
  searchUuidFields: ['id'],
  orderingFields: ['id', 'name', 'slug', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
  defaultOrdering: '-created_at',
};
