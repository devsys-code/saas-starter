import { ref } from 'vue';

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

export const authSession = ref<AuthSession | null>(readInitialSession());

export function getSession(): AuthSession | null {
  return authSession.value;
}

export function setSession(session: AuthSession): void {
  authSession.value = session;
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function clearSession(): void {
  authSession.value = null;
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TENANT_OVERRIDE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function getTenantOverride(): string | null {
  try {
    return localStorage.getItem(TENANT_OVERRIDE_KEY);
  } catch {
    return null;
  }
}
