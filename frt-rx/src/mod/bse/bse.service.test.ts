import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type AuthSession, clearSession, getSession, setSession } from '../../cor/auth.ts';
import { httpClient } from '../../cor/http.ts';
import { queryClient } from '../../cor/query.ts';
import { taskQueries } from '../tsk/tsk/tsk.service.ts';
import { authService } from './bse.service.ts';

function makeStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    removeItem: (key: string) => {
      store.delete(key);
    },
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };
}

function makeSession(tenantId: string, slug: string, userId: string): AuthSession {
  return {
    access_token: `token-${slug}`,
    token_type: 'bearer',
    tenant: { id: tenantId, name: slug.toUpperCase(), slug, is_active: true },
    user: {
      id: userId,
      tenant_id: tenantId,
      email: `${slug}@example.com`,
      role: 'admin',
      is_active: true,
    },
  };
}

describe('authService cache & session isolation', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', makeStorage());
    clearSession();
    queryClient.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    queryClient.clear();
  });

  it('clears queryClient cache on logout even when API call fails', async () => {
    const sessionA = makeSession('t-alfa', 'alfa', 'u-1');
    setSession(sessionA);
    queryClient.setQueryData(taskQueries.keys.list({ page: 1 }), { count: 1, results: [{ id: 'a1' }] });
    expect(queryClient.getQueryCache().getAll().length).toBe(1);

    vi.spyOn(httpClient, 'post').mockRejectedValueOnce(new Error('network down'));
    await authService.logout();

    expect(getSession()).toBeNull();
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
  });

  it('clears previous tenant cache on login and scopes crud query keys by tenant and user', async () => {
    const sessionA = makeSession('t-alfa', 'alfa', 'u-1');
    const sessionB = makeSession('t-beta', 'beta', 'u-2');

    vi.spyOn(httpClient, 'post')
      .mockResolvedValueOnce({ data: sessionA })
      .mockResolvedValueOnce({ data: {} })
      .mockResolvedValueOnce({ data: sessionB });

    await authService.login({ email: 'alfa@example.com', password: 'secret', tenant_slug: 'alfa' });
    const keyA = taskQueries.keys.list({ page: 1 });
    queryClient.setQueryData(keyA, { count: 1, results: [{ id: 'alfa-task' }] });
    expect(queryClient.getQueryCache().getAll().length).toBe(1);

    await authService.logout();
    expect(queryClient.getQueryCache().getAll().length).toBe(0);

    await authService.login({ email: 'beta@example.com', password: 'secret', tenant_slug: 'beta' });
    const keyB = taskQueries.keys.list({ page: 1 });

    expect(getSession()?.tenant.id).toBe('t-beta');
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
    expect(queryClient.getQueryData(keyB)).toBeUndefined();
    expect(keyA).not.toEqual(keyB);
  });

  it('clears queryClient cache on registerTenant', async () => {
    setSession(makeSession('t-alfa', 'alfa', 'u-1'));
    queryClient.setQueryData(['tasks', 'stale'], { count: 1, results: [] });

    const newSession = makeSession('t-gamma', 'gamma', 'u-3');
    vi.spyOn(httpClient, 'post').mockResolvedValueOnce({ data: newSession });

    await authService.registerTenant({
      tenant_name: 'Gamma',
      tenant_slug: 'gamma',
      email: 'gamma@example.com',
      password: 'Password123!',
      first_name: 'Ada',
      last_name: 'Lovelace',
    });

    expect(getSession()?.tenant.id).toBe('t-gamma');
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
  });
});
