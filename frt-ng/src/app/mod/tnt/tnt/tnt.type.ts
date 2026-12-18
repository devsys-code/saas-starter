import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Tenant extends BaseEntity {
  name?: string;
  slug?: string;
  country_code?: string;
  reference_currency_id?: string;
  currency_id?: string;
}

export interface TenantFilter extends BaseListParams {
  name?: string;
  slug?: string;
  country_code?: string;
}
