import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import axe from 'axe-core';
import { environment } from '../environments/environment';
import { authInterceptor } from './cor/ser/auth.interceptor';
import { AuthService } from './cor/ser/auth.service';
import type { SafeUser } from './cor/ser/models';
import { LoginPage } from './mod/uth/login';
import { TaskPage } from './mod/tsk/tsk/tsk.page';

const viewer = (): SafeUser => ({
  id: 'u-1',
  tenant_id: 't-1',
  email: 'viewer@test.com',
  role: 'viewer',
  is_active: true,
  created_at: '2026-12-05T00:00:00.000Z',
  updated_at: '2026-12-05T00:00:00.000Z',
  deleted_at: null,
});

const emptyPage = {
  count: 0,
  page: 1,
  size: 10,
  next: null,
  previous: null,
  first: null,
  last: null,
  results: [],
};

describe('auth interceptor', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
  });

  it('adjunta el bearer solo al origen de la API y no refresca el login', () => {
    const auth = TestBed.inject(AuthService);
    auth.setTokens({ accessToken: 'access-1', refreshToken: 'refresh-1' });
    const http = TestBed.inject(HttpTestingController);
    const api = TestBed.inject(HttpClient);
    api.get(`${environment.apiUrl}/task`).subscribe();
    api.get('https://example.test/task').subscribe();
    api.post(`${environment.apiUrl}/auth/login`, { email: 'a@b.c', password: 'x' }).subscribe({
      error: () => undefined,
    });

    const task = http.expectOne(`${environment.apiUrl}/task`);
    expect(task.request.headers.get('Authorization')).toBe('Bearer access-1');
    task.flush(emptyPage);

    const foreign = http.expectOne('https://example.test/task');
    expect(foreign.request.headers.get('Authorization')).toBeNull();
    foreign.flush({});

    const login = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(login.request.headers.get('Authorization')).toBeNull();
    login.flush({ statusCode: 401, message: 'Invalid email or password' }, { status: 401, statusText: 'Unauthorized' });
    http.verify();
  });
});

describe('login', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideHttpClient()],
    });
  });

  it('muestra el formulario y no tiene violaciones graves de axe', async () => {
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const email = root.querySelector('input[type="email"]') as HTMLInputElement;
    expect(email.labels?.length || root.querySelector('label')).toBeTruthy();
    const form = root.querySelector('form') as HTMLFormElement;
    expect(form.textContent).not.toContain('Registrar tenant');
    expect(form.textContent).not.toContain('Cambiar a tema oscuro');
    const header = root.querySelector('header') as HTMLElement;
    expect(header.querySelector('[aria-label="Registrar tenant"]')).toBeTruthy();
    expect(header.querySelector('[aria-label="Idioma"]')).toBeTruthy();
    expect(header.querySelector('[aria-label="Pantalla completa"]')).toBeTruthy();
    expect(header.querySelector('[aria-label="Cambiar a tema oscuro"]')).toBeTruthy();
    const results = await axe.run(root, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(serious).toEqual([]);
  });
});

describe('login submit', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '', component: LoginPage }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  it('envía las credenciales y navega al iniciar sesión', async () => {
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(LoginPage);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const email = root.querySelector('input[type="email"]') as HTMLInputElement;
    const password = root.querySelector('input[autocomplete="current-password"]') as HTMLInputElement;
    email.value = 'user1@tenant1.com';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    password.value = 'pass123*';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    const form = root.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const login = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(login.request.method).toBe('POST');
    expect(login.request.body).toEqual({ email: 'user1@tenant1.com', password: 'pass123*' });
    login.flush({ accessToken: 'access-1', refreshToken: 'refresh-1', expiresIn: 900 });
    await fixture.whenStable();
    const me = http.expectOne(`${environment.apiUrl}/auth/me`);
    me.flush({
      id: 'u-1',
      tenant_id: 't-1',
      email: 'user1@tenant1.com',
      role: 'tenant',
      is_active: true,
      created_at: '2026-12-05T00:00:00.000Z',
      updated_at: '2026-12-05T00:00:00.000Z',
      deleted_at: null,
    });
    await fixture.whenStable();
    fixture.detectChanges();
    expect(navigate).toHaveBeenCalledWith('/');
    http.verify();
  });
});

describe('tareas', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [TaskPage],
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  it('no envía orden hasta que el usuario ordena y oculta el alta al viewer', async () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set(viewer());
    const fixture = TestBed.createComponent(TaskPage);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const req = http.expectOne((candidate) => candidate.url === `${environment.apiUrl}/task`);
    expect(req.request.params.has('order_by')).toBe(false);
    expect(req.request.params.has('order_dir')).toBe(false);
    req.flush(emptyPage);
    await fixture.whenStable();
    fixture.detectChanges();
    const create = [...fixture.nativeElement.querySelectorAll('button')].find((button) =>
      (button.textContent ?? '').includes('Nuevo'),
    );
    expect(create).toBeUndefined();
    http
      .match((r) => r.url === `${environment.apiUrl}/currency` || r.url === `${environment.apiUrl}/auth/tenant`)
      .forEach((r) => r.flush(r.request.url.endsWith('/currency') ? emptyPage : null));
    http.verify();
  });
});
