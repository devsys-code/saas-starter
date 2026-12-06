import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http as mswHttp, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App.tsx';
import { I18nProvider } from '../cor/i18n/i18n.context.tsx';
import {
  API_BASE_URL,
  getAccessToken,
  getRefreshToken,
  http,
  setStoredTokens,
} from '../cor/ser/http.ts';
import { AuthProvider } from '../mod/uth/uth.context.tsx';
import { server } from './server.ts';

describe('Autenticación y single-flight refresh en 401', () => {
  it('inicia sesión, almacena tokens y redirige según el rol', async () => {
    const user = userEvent.setup();
    let capturedLoginBody: unknown = null;

    server.use(
      mswHttp.post(`${API_BASE_URL}/auth/login`, async ({ request }) => {
        capturedLoginBody = await request.json();
        return HttpResponse.json({
          accessToken: 'access-1',
          refreshToken: 'refresh-1',
          expiresIn: 900,
        });
      }),
      mswHttp.get(`${API_BASE_URL}/auth/me`, () => {
        return HttpResponse.json({
          id: 'u-1',
          tenant_id: 't-1',
          email: 'root@test.com',
          role: 'tenant',
          is_active: true,
          created_at: '2026-12-05T10:00:00.000Z',
          updated_at: '2026-12-05T10:00:00.000Z',
          deleted_at: null,
        });
      }),
      mswHttp.get(`${API_BASE_URL}/tenant`, () => {
        return HttpResponse.json({
          count: 0,
          page: 1,
          size: 10,
          next: null,
          previous: null,
          first: 1,
          last: 1,
          results: [],
        });
      }),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/login']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(screen.queryByLabelText(/tenant id/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar tenant' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Iniciar sesión' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar a tema oscuro' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/correo electrónico/i), 'root@test.com');
    await user.type(screen.getByLabelText(/^contraseña/i), 'StrongPass123!');
    await user.click(screen.getByRole('button', { name: 'Iniciar Sesión' }));

    await waitFor(() => {
      expect(getAccessToken()).toBe('access-1');
      expect(getRefreshToken()).toBe('refresh-1');
    });

    expect(capturedLoginBody).toEqual({
      email: 'root@test.com',
      password: 'StrongPass123!',
    });

    expect(await screen.findByRole('heading', { name: 'Tenants' })).toBeInTheDocument();
  });

  it('ejecuta un único refresh en 401 concurrentes y reintenta todas las peticiones', async () => {
    setStoredTokens({ accessToken: 'expired-access', refreshToken: 'refresh-old' });

    let refreshCallCount = 0;
    let capturedRefreshBody: unknown = null;

    server.use(
      mswHttp.get(`${API_BASE_URL}/task`, ({ request }) => {
        if (request.headers.get('authorization') === 'Bearer expired-access') {
          return HttpResponse.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 });
        }
        return HttpResponse.json({ ok: 'task' });
      }),
      mswHttp.get(`${API_BASE_URL}/user`, ({ request }) => {
        if (request.headers.get('authorization') === 'Bearer expired-access') {
          return HttpResponse.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 });
        }
        return HttpResponse.json({ ok: 'user' });
      }),
      mswHttp.post(`${API_BASE_URL}/auth/refresh`, async ({ request }) => {
        refreshCallCount += 1;
        capturedRefreshBody = await request.json();
        await delay(30);
        return HttpResponse.json({
          accessToken: 'fresh-access',
          refreshToken: 'refresh-new',
          expiresIn: 900,
        });
      }),
    );

    const [resA, resB] = await Promise.all([
      http.get<{ ok: string }>('/task'),
      http.get<{ ok: string }>('/user'),
    ]);

    expect(refreshCallCount).toBe(1);
    expect(capturedRefreshBody).toEqual({ refresh_token: 'refresh-old' });
    expect(getAccessToken()).toBe('fresh-access');
    expect(getRefreshToken()).toBe('refresh-new');
    expect(resA.data.ok).toBe('task');
    expect(resB.data.ok).toBe('user');
  });

  it('cambia el idioma de Español a English mediante el dropdown de idioma', async () => {
    localStorage.removeItem('app_locale');
    const user = userEvent.setup();

    render(
      <I18nProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/login']}>
            <AppRoutes />
          </MemoryRouter>
        </AuthProvider>
      </I18nProvider>,
    );

    expect(screen.getByRole('button', { name: 'Iniciar Sesión' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Idioma' }));
    await user.click(screen.getByRole('menuitem', { name: 'English' }));

    expect(await screen.findByRole('button', { name: 'Sign In' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Register tenant' })).toBeInTheDocument();
  });
});
