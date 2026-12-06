export type UserRole = 'tenant' | 'admin' | 'member' | 'viewer';
export type TrafficStatus = 'green' | 'yellow' | 'red';

export const APP_POLICY = {
  tenantOnly: ['tenant'] as const,
  adminOnly: ['tenant', 'admin'] as const,
  write: ['tenant', 'admin', 'member'] as const,
  read: ['tenant', 'admin', 'member', 'viewer'] as const,
};

export const hasAllowedRole = (
  role: UserRole | undefined,
  allowed: readonly UserRole[],
): boolean => Boolean(role && allowed.includes(role));

export interface SafeUser {
  id: string;
  tenant_id: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface PaginatedResult<T> {
  count: number;
  page: number;
  size: number;
  next: number | null;
  previous: number | null;
  first: number | null;
  last: number | null;
  results: T[];
}

export interface ApiError {
  statusCode: number;
  message: string;
  messages: string[];
}

export interface BaseRecord {
  id: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}
