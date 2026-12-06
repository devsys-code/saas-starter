import type { BaseRecord } from '../../../cor/ser/models';

export interface Person extends BaseRecord {
  user_id: string;
  first_name: string;
  last_name: string;
  phone: string | null;
}

export interface PersonWrite {
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
}
