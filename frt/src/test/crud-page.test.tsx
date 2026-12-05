import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http as mswHttp, HttpResponse } from 'msw';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '../App.tsx';
import type { SafeUser } from '../cor/ser/auth.ts';
import { API_BASE_URL, setStoredTokens } from '../cor/ser/http.ts';
import { AuthProvider } from '../mod/uth/uth.context.tsx';
import { server } from './server.ts';

const makeAuthUser = (role: SafeUser['role']): SafeUser => ({
  id: 'u-auth',
  tenant_id: 't-1',
  email: `${role}@test.com`,
  role,
  is_active: true,
  created_at: '2026-12-05T10:00:00.000Z',
  updated_at: '2026-12-05T10:00:00.000Z',
  deleted_at: null,
});

describe('CrudModulePage y restricciones de rol (AppPolicy)', () => {
  it('lista, crea registros y muestra error 409 dentro del modal sin cerrarlo', async () => {
    const user = userEvent.setup();
    setStoredTokens({ accessToken: 'valid-token', refreshToken: 'valid-refresh' });

    const tenants = [
      {
        id: 't-1',
        name: 'Acme Corp',
        slug: 'acme-corp',
        is_active: true,
        created_at: '2026-12-05T10:00:00.000Z',
        updated_at: '2026-12-05T10:00:00.000Z',
        deleted_at: null,
      },
    ];

    server.use(
      mswHttp.get(`${API_BASE_URL}/auth/me`, () => HttpResponse.json(makeAuthUser('tenant'))),
      mswHttp.get(`${API_BASE_URL}/tenant`, () =>
        HttpResponse.json({
          count: tenants.length,
          page: 1,
          size: 10,
          next: null,
          previous: null,
          first: 1,
          last: 1,
          results: tenants,
        }),
      ),
      mswHttp.post(`${API_BASE_URL}/tenant/create`, async ({ request }) => {
        const body = (await request.json()) as { name: string; slug: string };
        if (body.slug === 'acme-corp') {
          return HttpResponse.json(
            {
              statusCode: 409,
              message: 'El slug acme-corp ya existe',
              path: '/tenant/create',
              timestamp: '2026-12-05T10:05:00.000Z',
            },
            { status: 409 },
          );
        }
        const created = {
          id: 't-2',
          name: body.name,
          slug: body.slug,
          is_active: true,
          created_at: '2026-12-05T10:06:00.000Z',
          updated_at: '2026-12-05T10:06:00.000Z',
          deleted_at: null,
        };
        tenants.push(created);
        return HttpResponse.json(created, { status: 201 });
      }),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/tenants']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByText('Acme Corp', undefined, { timeout: 3000 })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /nuevo tenant/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/nombre/i), 'Duplicado');
    await user.type(within(dialog).getByLabelText(/slug/i), 'acme-corp');
    await user.click(within(dialog).getByRole('button', { name: /^aceptar$/i }));

    const alert = await within(dialog).findByRole('alert');
    expect(alert).toHaveTextContent('El slug acme-corp ya existe');

    await user.clear(within(dialog).getByLabelText(/slug/i));
    await user.type(within(dialog).getByLabelText(/slug/i), 'nuevo-slug');
    await user.click(within(dialog).getByRole('button', { name: /^aceptar$/i }));

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Duplicado')).toBeInTheDocument();
  });

  it('oculta módulos tenantOnly y bloquea /tenants para rol viewer, sin botones de escritura', async () => {
    setStoredTokens({ accessToken: 'valid-token', refreshToken: 'valid-refresh' });

    server.use(
      mswHttp.get(`${API_BASE_URL}/auth/me`, () => HttpResponse.json(makeAuthUser('viewer'))),
      mswHttp.get(`${API_BASE_URL}/task`, () =>
        HttpResponse.json({
          count: 1,
          page: 1,
          size: 10,
          next: null,
          previous: null,
          first: 1,
          last: 1,
          results: [
            {
              id: 'task-1',
              tenant_id: 't-1',
              user_id: null,
              title: 'Revisar métricas',
              description: null,
              status: 'yellow',
              due_date: null,
              is_active: true,
              created_at: '2026-12-05T10:00:00.000Z',
              updated_at: '2026-12-05T10:00:00.000Z',
              deleted_at: null,
            },
          ],
        }),
      ),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/tasks']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByText('Revisar métricas')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Tenants' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /nueva tarea/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /editar/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /eliminar/i })).not.toBeInTheDocument();
  });

  it('RoleGuard bloquea acceso directo a /tenants cuando el rol es admin', async () => {
    setStoredTokens({ accessToken: 'valid-token', refreshToken: 'valid-refresh' });

    server.use(
      mswHttp.get(`${API_BASE_URL}/auth/me`, () => HttpResponse.json(makeAuthUser('admin'))),
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/tenants']}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>,
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /no tienes permisos suficientes/i,
    );
  });
});
