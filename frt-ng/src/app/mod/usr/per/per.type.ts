import type { BaseEntity, BaseListParams } from '../../../cor/http-types';
import type { UserRole } from '../usr/usr.type';

export interface Person extends BaseEntity {
  user_id?: string;
  user_tenant_id?: string | null;
  user_email?: string | null;
  user_role?: UserRole | null;
  user_is_active?: boolean | null;
  first_name?: string;
  last_name?: string;
  phone?: string | null;
}

export interface PersonFormPayload {
  email?: string;
  password?: string;
  role?: UserRole;
  first_name?: string;
  last_name?: string;
  phone?: string | null;
}

export interface PersonFilter extends BaseListParams {
  user_id?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
}
