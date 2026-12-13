import { type AuthSession, clearSession, setSession } from '../../cor/auth.ts';
import { buildApiPath } from '../../cor/env.ts';
import { httpClient } from '../../cor/http.ts';
import { queryClient } from '../../cor/query.ts';

export interface LoginPayload {
  email: string;
  password: string;
  tenant_slug?: string;
}

export interface RegisterTenantPayload {
  tenant_name: string;
  tenant_slug: string;
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  phone?: string;
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    const body: LoginPayload = {
      email: payload.email.trim(),
      password: payload.password,
      ...(payload.tenant_slug?.trim() ? { tenant_slug: payload.tenant_slug.trim() } : {}),
    };
    const { data } = await httpClient.post<AuthSession>(buildApiPath('auth/login'), body);
    queryClient.clear();
    setSession(data);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await httpClient.post(buildApiPath('auth/logout'), {});
    } catch {
      // ignore network/401 errors on logout
    } finally {
      clearSession();
      queryClient.clear();
    }
  },

  async registerTenant(payload: RegisterTenantPayload): Promise<AuthSession> {
    const body = {
      name: payload.tenant_name.trim(),
      slug: payload.tenant_slug.trim(),
      email: payload.email.trim(),
      password: payload.password,
      first_name: payload.first_name.trim(),
      last_name: payload.last_name.trim(),
      ...(payload.phone?.trim() ? { phone: payload.phone.trim() } : {}),
    };
    const { data } = await httpClient.post<AuthSession>(buildApiPath('tenant/create'), body);
    queryClient.clear();
    setSession(data);
    return data;
  },
};
