import type { BaseRecord } from '../../../cor/ser/models';

export interface Tenant extends BaseRecord {
  name: string;
  slug: string;
}

export interface TenantWrite {
  name: string;
  slug: string;
}
