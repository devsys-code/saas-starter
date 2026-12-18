import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Currency extends BaseEntity {
  code?: string;
  name?: string;
  symbol?: string;
  decimals?: number;
  is_base?: boolean;
  allows_subscription?: boolean;
}

export interface CurrencyFilter extends BaseListParams {
  code?: string;
  name?: string;
}
