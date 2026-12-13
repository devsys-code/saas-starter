import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Tenant extends BaseEntity {
  name?: string;
  slug?: string;
}

export interface TenantFilter extends BaseListParams {
  name?: string;
  slug?: string;
}
