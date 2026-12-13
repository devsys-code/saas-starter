import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export interface Person extends BaseEntity {
  user_id?: string;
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
