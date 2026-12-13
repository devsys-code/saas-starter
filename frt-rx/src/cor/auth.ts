import { useSyncExternalStore } from 'react';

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
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSession: AuthSession | null = null;

function notify(): void {
  for (const fn of listeners) fn();
}

export function getSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw === cachedRaw) return cachedSession;
    cachedRaw = raw;
    cachedSession = raw ? (JSON.parse(raw) as AuthSession) : null;
    return cachedSession;
  } catch {
    return null;
  }
}

export function setSession(session: AuthSession): void {
  const raw = JSON.stringify(session);
  cachedRaw = raw;
  cachedSession = session;
  try {
    localStorage.setItem(SESSION_KEY, raw);
  } catch {
    // ignore storage errors
  }
  notify();
}

export function clearSession(): void {
  cachedRaw = null;
  cachedSession = null;
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TENANT_OVERRIDE_KEY);
  } catch {
    // ignore storage errors
  }
  notify();
}

export function getTenantOverride(): string | null {
  try {
    return localStorage.getItem(TENANT_OVERRIDE_KEY);
  } catch {
    return null;
  }
}

export function useAuthSession(): AuthSession | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    getSession,
    () => null,
  );
}
