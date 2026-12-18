import type { FilterConfig } from '../../../utl/filter.js';

export const EXCHANGE_RATE_FILTER_CONFIG: FilterConfig = {
  stringFields: ['source'],
  boolFields: ['is_active'],
  numberFields: ['rate'],
  dateFields: ['effective_at', 'created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'from_currency_id', 'to_currency_id'],
  searchTextFields: ['source'],
  searchUuidFields: ['id', 'from_currency_id', 'to_currency_id'],
  orderingFields: [
    'id',
    'from_currency_id',
    'to_currency_id',
    'rate',
    'effective_at',
    'source',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  ],
  defaultOrdering: '-effective_at',
};
