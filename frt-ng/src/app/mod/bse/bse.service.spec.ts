import '@angular/compiler';
import { HttpClient } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type AuthSession, AuthStore } from '../../cor/auth';
import { BseService } from './bse.service';

const SESSION_A: AuthSession = {
  access_token: 'tok-a',
  token_type: 'bearer',
  tenant: { id: 't-a', name: 'Alfa', slug: 'alfa', is_active: true },
  user: { id: 'u-a', tenant_id: 't-a', email: 'a@alfa.test', role: 'tenant', is_active: true },
};

const SESSION_B: AuthSession = {
  access_token: 'tok-b',
  token_type: 'bearer',
  tenant: { id: 't-b', name: 'Beta', slug: 'beta', is_active: true },
  user: { id: 'u-b', tenant_id: 't-b', email: 'b@beta.test', role: 'tenant', is_active: true },
};

function createMemoryStorage(): Storage {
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

describe('BseService', () => {
  let storage: Storage;
  let auth: AuthStore;
  let queryClient: QueryClient;
  let postMock: ReturnType<typeof vi.fn>;
  let service: BseService;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);
    auth = new AuthStore();
    queryClient = new QueryClient();
    postMock = vi.fn();

    const injector = Injector.create({
      providers: [
        { provide: HttpClient, useValue: { post: postMock } },
        { provide: AuthStore, useValue: auth },
        { provide: QueryClient, useValue: queryClient },
      ],
    });
    service = runInInjectionContext(injector, () => new BseService());
  });

  it('clears query cache and stores session on login', async () => {
    queryClient.setQueryData(['tasks', 'list'], ['SECRETO-ALFA']);
    postMock.mockReturnValue(of(SESSION_B));

    const session = await service.login({ email: ' b@beta.test ', password: 'secret' });

    expect(session).toEqual(SESSION_B);
    expect(queryClient.getQueryData(['tasks', 'list'])).toBeUndefined();
    expect(auth.session()).toEqual(SESSION_B);
  });

  it('clears query cache and session on logout even if API fails', async () => {
    auth.setSession(SESSION_A);
    queryClient.setQueryData(['tasks', 'list'], ['SECRETO-ALFA']);
    postMock.mockReturnValue(throwError(() => new Error('Network error')));

    await service.logout();

    expect(queryClient.getQueryData(['tasks', 'list'])).toBeUndefined();
    expect(auth.session()).toBeNull();
    expect(storage.getItem('app_session')).toBeNull();
  });

  it('clears query cache and stores session on registerTenant', async () => {
    queryClient.setQueryData(['tasks', 'list'], ['SECRETO-ALFA']);
    postMock.mockReturnValue(of(SESSION_B));

    const session = await service.registerTenant({
      tenant_name: 'Beta',
      tenant_slug: 'beta',
      email: 'b@beta.test',
      password: 'secret',
      first_name: 'Bob',
      last_name: 'Beta',
    });

    expect(session).toEqual(SESSION_B);
    expect(queryClient.getQueryData(['tasks', 'list'])).toBeUndefined();
    expect(auth.session()).toEqual(SESSION_B);
  });
});
