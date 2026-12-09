import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  country_code: string;
  reference_currency_id: string;
  currency_id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreateTenantDto {
  name: string;
  slug: string;
  country_code?: string;
  reference_currency_id?: string;
  currency_id?: string;
}

export type UpdateTenantDto = Partial<CreateTenantDto>;

export interface FilterTenantDto extends BaseFilterParams {
  name_starts?: string;
  name_ends?: string;
  name_contains?: string;
  slug?: string;
  country_code?: string;
  reference_currency_id?: string;
  currency_id?: string;
}
