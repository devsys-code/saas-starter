import {
  clearStoredTokens,
  getRefreshToken,
  http,
  setStoredTokens,
  type AuthTokens,
} from './http.ts';

export type UserRole = 'tenant' | 'admin' | 'member' | 'viewer';
export type TrafficStatus = 'green' | 'yellow' | 'red';

export const APP_POLICY = {
  tenantOnly: ['tenant'] as const satisfies readonly UserRole[],
  adminOnly: ['tenant', 'admin'] as const satisfies readonly UserRole[],
  write: ['tenant', 'admin', 'member'] as const satisfies readonly UserRole[],
  read: ['tenant', 'admin', 'member', 'viewer'] as const satisfies readonly UserRole[],
};

export const hasAllowedRole = (
  role: UserRole | undefined,
  allowed: readonly UserRole[],
): boolean => {
  if (!role) return false;
  return allowed.includes(role);
};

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

export interface LoginPayload {
  email: string;
  password: string;
  tenant_id?: string;
}

export const loginRequest = async (payload: LoginPayload): Promise<AuthTokens> => {
  const body: LoginPayload = {
    email: payload.email.trim(),
    password: payload.password,
  };
  if (payload.tenant_id?.trim()) {
    body.tenant_id = payload.tenant_id.trim();
  }
  const { data } = await http.post<AuthTokens>('/auth/login', body);
  setStoredTokens(data);
  return data;
};

export const meRequest = async (signal?: AbortSignal): Promise<SafeUser> => {
  const { data } = await http.get<SafeUser>('/auth/me', { signal });
  return data;
};

export const logoutRequest = async (): Promise<void> => {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) {
      await http.post('/auth/logout', { refresh_token: refreshToken });
    }
  } finally {
    clearStoredTokens();
  }
};
