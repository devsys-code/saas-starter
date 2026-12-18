import type { FilterConfig } from '../../../utl/filter.js';

export const TENANT_FILTER_CONFIG: FilterConfig = {
  stringFields: ['name', 'slug', 'country_code'],
  exactFields: ['slug', 'country_code'],
  boolFields: ['is_active'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'reference_currency_id', 'currency_id'],
  searchTextFields: ['name', 'slug', 'country_code'],
  searchUuidFields: ['id', 'reference_currency_id', 'currency_id'],
  orderingFields: [
    'id',
    'name',
    'slug',
    'country_code',
    'reference_currency_id',
    'currency_id',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  ],
  defaultOrdering: '-created_at',
};
