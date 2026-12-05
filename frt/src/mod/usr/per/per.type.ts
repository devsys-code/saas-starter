import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Person {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePersonDto {
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
}

export type UpdatePersonDto = Partial<CreatePersonDto>;

export interface FilterPersonDto extends BaseFilterParams {
  user_id?: string;
  first_name_starts?: string;
  first_name_ends?: string;
  first_name_contains?: string;
  last_name_starts?: string;
  last_name_ends?: string;
  last_name_contains?: string;
  phone_starts?: string;
  phone_ends?: string;
  phone_contains?: string;
}
