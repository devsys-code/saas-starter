import type { BaseRecord } from '../../../cor/ser/models';

export interface Tenant extends BaseRecord {
  name: string;
  slug: string;
  country_code: string;
  reference_currency_id: string;
  currency_id: string;
}

export interface TenantWrite {
  name: string;
  slug: string;
  country_code?: string;
  reference_currency_id?: string;
  currency_id?: string;
}
