import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { lastValueFrom } from 'rxjs';
import { type AuthSession, AuthStore } from '../../cor/auth';
import { buildApiPath, ENV } from '../../cor/env';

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

@Injectable({ providedIn: 'root' })
export class BseService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthStore);
  private readonly queryClient = inject(QueryClient);

  private url(path: string): string {
    return `${ENV.apiBaseUrl}${buildApiPath(path)}`;
  }

  async login(payload: LoginPayload): Promise<AuthSession> {
    const body: LoginPayload = {
      email: payload.email.trim(),
      password: payload.password,
      ...(payload.tenant_slug?.trim() ? { tenant_slug: payload.tenant_slug.trim() } : {}),
    };
    const session = await lastValueFrom(this.http.post<AuthSession>(this.url('auth/login'), body));
    this.queryClient.clear();
    this.auth.setSession(session);
    return session;
  }

  async logout(): Promise<void> {
    try {
      await lastValueFrom(this.http.post(this.url('auth/logout'), {}));
    } catch {
      // ignore network/401 errors on logout
    } finally {
      this.queryClient.clear();
      this.auth.clearSession();
    }
  }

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
    const session = await lastValueFrom(this.http.post<AuthSession>(this.url('tenant/create'), body));
    this.queryClient.clear();
    this.auth.setSession(session);
    return session;
  }
}
