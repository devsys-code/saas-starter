import type { BaseRecord } from '../../../cor/ser/models';

export interface Currency extends BaseRecord {
  code: string;
  name: string;
  symbol: string;
  decimals: number;
  is_base: boolean;
  allows_subscription: boolean;
}

export interface CurrencyWrite {
  code: string;
  name: string;
  symbol: string;
  decimals?: number;
  is_base?: boolean;
  allows_subscription?: boolean;
}
