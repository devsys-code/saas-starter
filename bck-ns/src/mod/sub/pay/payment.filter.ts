import { PaymentStatus } from '../../../../generated/prisma/enums.js';
import type { FilterConfig } from '../../../utl/filter.js';

export const PAYMENT_FILTER_CONFIG: FilterConfig = {
  exactFields: ['status'],
  enumFields: { status: Object.values(PaymentStatus) },
  boolFields: ['is_active'],
  numberFields: ['amount', 'exchange_rate', 'base_amount'],
  dateFields: ['paid_at', 'created_at', 'updated_at', 'deleted_at'],
  uuidFields: ['id', 'subscription_id', 'currency_id'],
  searchEnumFields: { status: Object.values(PaymentStatus) },
  searchUuidFields: ['id', 'subscription_id', 'currency_id'],
  orderingFields: [
    'id',
    'subscription_id',
    'currency_id',
    'amount',
    'exchange_rate',
    'base_amount',
    'status',
    'paid_at',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  ],
  defaultOrdering: '-created_at',
};
