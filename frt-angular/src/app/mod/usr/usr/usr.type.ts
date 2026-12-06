import type { BaseRecord, UserRole } from '../../../cor/ser/models';

export interface UserRecord extends BaseRecord {
  tenant_id: string;
  email: string;
  role: UserRole;
}

export interface UserWrite {
  tenant_id?: string;
  email: string;
  password?: string;
  role?: UserRole;
}
