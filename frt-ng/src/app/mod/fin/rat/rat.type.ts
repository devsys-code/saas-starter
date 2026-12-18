import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface ExchangeRate extends BaseEntity {
  from_currency_id?: string;
  to_currency_id?: string;
  rate?: number | string;
  effective_at?: string;
  source?: string | null;
}

export interface ExchangeRateFilter extends BaseListParams {
  from_currency_id?: string;
  to_currency_id?: string;
  source?: string;
}
