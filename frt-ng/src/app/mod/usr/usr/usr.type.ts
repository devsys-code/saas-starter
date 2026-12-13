import type { BaseEntity, BaseListParams } from '../../../cor/http-types';

export const USER_ROLE = {
  TENANT: 'tenant',
  ADMIN: 'admin',
  MEMBER: 'member',
  VIEWER: 'viewer',
} as const;

export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export interface User extends BaseEntity {
  tenant_id?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

export interface UserFilter extends BaseListParams {
  tenant_id?: string;
  email?: string;
  role?: UserRole | '';
}
