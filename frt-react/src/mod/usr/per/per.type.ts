import type { UserRole } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export interface Person {
  id: string;
  user_id: string;
  tenant_id?: string;
  email?: string;
  role?: UserRole;
  is_connected?: boolean;
  first_name: string;
  last_name: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface CreatePersonDto {
  first_name: string;
  last_name: string;
  phone?: string | null;
  email: string;
  password: string;
  role?: UserRole;
  tenant_id?: string;
}

export interface UpdatePersonDto {
  first_name?: string;
  last_name?: string;
  phone?: string | null;
  email?: string;
  password?: string;
  role?: UserRole;
}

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
