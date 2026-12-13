import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type AuthSession, clearSession, getSession, setSession } from './auth.ts';
import { ApiRequestError, httpClient } from './http.ts';
import { queryClient } from './query.ts';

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

const sampleSession: AuthSession = {
  access_token: 'expired-token',
  token_type: 'bearer',
  tenant: { id: 't-1', name: 'Alfa', slug: 'alfa', is_active: true },
  user: { id: 'u-1', tenant_id: 't-1', email: 'u@alfa.com', role: 'admin', is_active: true },
};

describe('httpClient 401 handling', () => {
  const originalAdapter = httpClient.defaults.adapter;

  beforeEach(() => {
    vi.stubGlobal('localStorage', makeStorage());
    clearSession();
    queryClient.clear();
  });

  afterEach(() => {
    httpClient.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    queryClient.clear();
  });

  it('clears session and queryClient cache on 401 response when a session exists', async () => {
    setSession(sampleSession);
    queryClient.setQueryData(['tasks', 't-1:u-1', 'list', {}], { count: 1, results: [{ id: '1' }] });
    expect(getSession()).not.toBeNull();
    expect(queryClient.getQueryCache().getAll().length).toBe(1);

    httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
          data: { detail: 'Token expired' },
        },
      );
    };

    await expect(httpClient.get('/task')).rejects.toMatchObject({
      name: 'ApiRequestError',
      status: 401,
      message: 'Token expired',
    });

    expect(getSession()).toBeNull();
    expect(queryClient.getQueryCache().getAll().length).toBe(0);
  });

  it('rejects with ApiRequestError on 401 when no session exists', async () => {
    httpClient.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        config,
        undefined,
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: new AxiosHeaders(),
          config,
          data: { detail: 'Invalid credentials' },
        },
      );
    };

    await expect(httpClient.post('/auth/login', {})).rejects.toBeInstanceOf(ApiRequestError);
    expect(getSession()).toBeNull();
  });
});
