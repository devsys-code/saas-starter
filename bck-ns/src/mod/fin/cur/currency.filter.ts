import type { FilterConfig } from '../../../utl/filter.js';

export const CURRENCY_FILTER_CONFIG: FilterConfig = {
  stringFields: ['code', 'name', 'symbol'],
  exactFields: ['code'],
  boolFields: ['is_base', 'allows_subscription', 'is_active'],
  numberFields: ['decimals'],
  dateFields: ['created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id'],
  searchTextFields: ['code', 'name'],
  searchUuidFields: ['id'],
  orderingFields: [
    'id',
    'code',
    'name',
    'symbol',
    'decimals',
    'is_base',
    'allows_subscription',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  ],
  defaultOrdering: 'code',
};
