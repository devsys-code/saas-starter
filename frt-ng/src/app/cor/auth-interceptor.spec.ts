import '@angular/compiler';
import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { firstValueFrom, of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type AuthSession, AuthStore } from './auth';
import { authInterceptor } from './auth-interceptor';
import { ApiRequestError } from './http-types';

const SESSION: AuthSession = {
  access_token: 'tok-expired',
  token_type: 'bearer',
  tenant: { id: 't-1', name: 'Alfa', slug: 'alfa', is_active: true },
  user: { id: 'u-1', tenant_id: 't-1', email: 'a@alfa.test', role: 'tenant', is_active: true },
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

describe('authInterceptor', () => {
  let storage: Storage;
  let auth: AuthStore;
  let queryClient: QueryClient;
  let navigateByUrlMock: ReturnType<typeof vi.fn>;
  let injector: Injector;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);
    auth = new AuthStore();
    auth.setSession(SESSION);
    queryClient = new QueryClient();
    queryClient.setQueryData(['tasks', 'list'], ['row-1']);
    navigateByUrlMock = vi.fn().mockResolvedValue(true);

    injector = Injector.create({
      providers: [
        { provide: AuthStore, useValue: auth },
        { provide: QueryClient, useValue: queryClient },
        { provide: Router, useValue: { navigateByUrl: navigateByUrlMock } },
      ],
    });
  });

  it('attaches Authorization header when authenticated', async () => {
    const req = new HttpRequest('GET', '/api/task');
    let seenAuthHeader: string | null = null;

    await runInInjectionContext(injector, () =>
      firstValueFrom(
        authInterceptor(req, (nextReq) => {
          seenAuthHeader = nextReq.headers.get('Authorization');
          return of(new HttpResponse({ status: 200 }));
        }),
      ),
    );

    expect(seenAuthHeader).toBe('Bearer tok-expired');
  });

  it('clears session, clears query cache, and redirects to /login on ApiRequestError 401', async () => {
    const req = new HttpRequest('GET', '/api/user');

    await expect(
      runInInjectionContext(injector, () =>
        firstValueFrom(
          authInterceptor(req, () => throwError(() => new ApiRequestError(401, 'Unauthorized'))),
        ),
      ),
    ).rejects.toBeInstanceOf(ApiRequestError);

    expect(auth.session()).toBeNull();
    expect(storage.getItem('app_session')).toBeNull();
    expect(queryClient.getQueryData(['tasks', 'list'])).toBeUndefined();
    expect(navigateByUrlMock).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });

  it('clears session, clears query cache, and redirects to /login on HttpErrorResponse 401', async () => {
    const req = new HttpRequest('GET', '/api/user');

    await expect(
      runInInjectionContext(injector, () =>
        firstValueFrom(
          authInterceptor(req, () => throwError(() => new HttpErrorResponse({ status: 401 }))),
        ),
      ),
    ).rejects.toBeInstanceOf(HttpErrorResponse);

    expect(auth.session()).toBeNull();
    expect(storage.getItem('app_session')).toBeNull();
    expect(queryClient.getQueryData(['tasks', 'list'])).toBeUndefined();
    expect(navigateByUrlMock).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });
});
