import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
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
    const email = fixture.nativeElement.querySelector('input[type="email"]') as HTMLInputElement;
    expect(email.labels?.length || fixture.nativeElement.querySelector('label')).toBeTruthy();
    const results = await axe.run(fixture.nativeElement as HTMLElement, {
      rules: { 'color-contrast': { enabled: false } },
    });
    const serious = results.violations.filter((item) => item.impact === 'serious' || item.impact === 'critical');
    expect(serious).toEqual([]);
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
    http.verify();
  });
});
