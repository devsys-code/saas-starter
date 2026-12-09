import type { SafeUser, UserRole } from '../../../cor/ser/auth.ts';
import type { BaseFilterParams } from '../../../cor/ser/http.ts';

export type UserRecord = SafeUser & { is_connected?: boolean };

export interface CreateUserDto {
  tenant_id?: string;
  email: string;
  password: string;
  role?: UserRole;
}

export type UpdateUserDto = Partial<CreateUserDto>;

export interface FilterUserDto extends BaseFilterParams {
  tenant_id?: string;
  email_starts?: string;
  email_ends?: string;
  email_contains?: string;
  role?: UserRole;
}
