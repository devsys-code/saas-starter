import { computed, Injectable, signal } from '@angular/core';

export interface AuthPerson {
  id: string;
  first_name: string;
  last_name: string;
  phone?: string | null;
}

export interface AuthUser {
  id: string;
  tenant_id: string;
  email: string;
  role: 'tenant' | 'admin' | 'member' | 'viewer';
  is_active: boolean;
  person?: AuthPerson | null;
}

export interface AuthTenant {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  tenant: AuthTenant;
  user: AuthUser;
}

const SESSION_KEY = 'app_session';
const TENANT_OVERRIDE_KEY = 'app_tenant_override';

function readInitialSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AuthSession) : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly _session = signal<AuthSession | null>(readInitialSession());
  readonly session = this._session.asReadonly();
  readonly isAuthenticated = computed(() => Boolean(this._session()?.access_token));

  setSession(next: AuthSession): void {
    this._session.set(next);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  clearSession(): void {
    this._session.set(null);
    try {
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(TENANT_OVERRIDE_KEY);
    } catch {
      // ignore storage errors
    }
  }

  getTenantOverride(): string | null {
    try {
      return localStorage.getItem(TENANT_OVERRIDE_KEY);
    } catch {
      return null;
    }
  }
}
