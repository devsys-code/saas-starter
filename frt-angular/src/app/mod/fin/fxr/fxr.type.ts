import type { BaseRecord } from '../../../cor/ser/models';

export interface ExchangeRate extends BaseRecord {
  from_currency_id: string;
  to_currency_id: string;
  rate: string | number;
  effective_at: string;
  source: string | null;
}

export interface ExchangeRateWrite {
  from_currency_id: string;
  to_currency_id: string;
  rate: number;
  effective_at: string;
  source?: string | null;
}
