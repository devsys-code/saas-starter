import { SubscriptionStatus } from '../../../../generated/prisma/enums.js';
import type { FilterConfig } from '../../../utl/filter.js';

export const SUBSCRIPTION_FILTER_CONFIG: FilterConfig = {
  stringFields: ['plan_name'],
  exactFields: ['status'],
  enumFields: { status: Object.values(SubscriptionStatus) },
  boolFields: ['is_active'],
  numberFields: ['amount'],
  dateFields: ['start_date', 'end_date', 'created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'tenant_id', 'currency_id'],
  searchTextFields: ['plan_name'],
  searchEnumFields: { status: Object.values(SubscriptionStatus) },
  searchUuidFields: ['id', 'tenant_id', 'currency_id'],
  orderingFields: [
    'id',
    'tenant_id',
    'currency_id',
    'plan_name',
    'amount',
    'status',
    'start_date',
    'end_date',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  ],
  defaultOrdering: '-created_at',
};
