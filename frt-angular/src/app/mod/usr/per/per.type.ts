import type { BaseRecord, UserRole } from '../../../cor/ser/models';

export interface Person extends BaseRecord {
  user_id: string;
  tenant_id?: string;
  email?: string;
  role?: UserRole;
  is_connected?: boolean;
  first_name: string;
  last_name: string;
  phone: string | null;
}

export interface PersonWrite {
  first_name: string;
  last_name: string;
  phone?: string | null;
  email?: string;
  password?: string;
  role?: UserRole;
  tenant_id?: string;
}
