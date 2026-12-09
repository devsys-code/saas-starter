import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../cor/ser/auth.service';
import type { SafeUser } from '../../../cor/ser/models';
import { TaskForm } from './tsk.form';
import { TaskPage } from './tsk.page';
import type { Task, TaskWrite } from './tsk.type';

const adminUser = (): SafeUser => ({
  id: 'u-admin',
  tenant_id: 't-1',
  email: 'admin@test.com',
  role: 'admin',
  is_active: true,
  created_at: '2026-12-05T00:00:00.000Z',
  updated_at: '2026-12-05T00:00:00.000Z',
  deleted_at: null,
});

const sampleTask = (): Task => ({
  id: 'tsk-1',
  tenant_id: 't-1',
  user_id: null,
  title: 'Revisar deploy',
  description: null,
  price: '0.00',
  status: 'yellow',
  due_date: '2026-12-31T00:00:00.000Z',
  is_active: true,
  created_at: '2026-12-05T00:00:00.000Z',
  updated_at: '2026-12-05T00:00:00.000Z',
  deleted_at: null,
});

const pageWithTask = () => ({
  count: 1,
  page: 1,
  size: 10,
  next: null,
  previous: null,
  first: 1,
  last: 1,
  results: [sampleTask()],
});

describe('TaskPage interacciones', () => {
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

  it('ordena asc en el primer clic y desc en el segundo', async () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set(adminUser());
    const fixture = TestBed.createComponent(TaskPage);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    const initial = http.expectOne((r) => r.url === `${environment.apiUrl}/task`);
    expect(initial.request.params.has('order_by')).toBe(false);
    initial.flush(pageWithTask());
    await fixture.whenStable();
    fixture.detectChanges();

    const titleBtn = [...fixture.nativeElement.querySelectorAll('th button')].find((b) =>
      (b.textContent ?? '').includes('Título'),
    ) as HTMLButtonElement;
    titleBtn.click();
    fixture.detectChanges();

    const ascReq = http.expectOne((r) => r.url === `${environment.apiUrl}/task`);
    expect(ascReq.request.params.get('order_by')).toBe('title');
    expect(ascReq.request.params.get('order_dir')).toBe('asc');
    ascReq.flush(pageWithTask());
    await fixture.whenStable();
    fixture.detectChanges();

    titleBtn.click();
    fixture.detectChanges();

    const descReq = http.expectOne((r) => r.url === `${environment.apiUrl}/task`);
    expect(descReq.request.params.get('order_by')).toBe('title');
    expect(descReq.request.params.get('order_dir')).toBe('desc');
    descReq.flush(pageWithTask());
    http
      .match((r) => r.url === `${environment.apiUrl}/currency` || r.url === `${environment.apiUrl}/auth/tenant`)
      .forEach((r) => r.flush(r.request.url.endsWith('/currency') ? { results: [] } : null));
    http.verify();
  });

  it('elimina directamente sin modal de confirmación', async () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set(adminUser());
    const fixture = TestBed.createComponent(TaskPage);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);

    http.expectOne((r) => r.url === `${environment.apiUrl}/task`).flush(pageWithTask());
    await fixture.whenStable();
    fixture.detectChanges();

    const deleteBtn = fixture.nativeElement.querySelector(
      'button[aria-label*="Eliminar Revisar deploy"]',
    ) as HTMLButtonElement;
    expect(deleteBtn).toBeTruthy();
    deleteBtn.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('dialog')).toBeNull();

    const delReq = http.expectOne(`${environment.apiUrl}/task/delete/tsk-1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
    fixture.detectChanges();

    const reloadReq = http.expectOne((r) => r.url === `${environment.apiUrl}/task`);
    reloadReq.flush(pageWithTask());
    http
      .match((r) => r.url === `${environment.apiUrl}/currency` || r.url === `${environment.apiUrl}/auth/tenant`)
      .forEach((r) => r.flush(r.request.url.endsWith('/currency') ? { results: [] } : null));
    http.verify();
  });
});

describe('TaskForm payload', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [TaskForm],
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
  });

  it('envía el payload correcto con título recortado y fecha ISO', async () => {
    const auth = TestBed.inject(AuthService);
    auth.user.set(adminUser());
    const saved: TaskWrite[] = [];

    const fixture = TestBed.createComponent(TaskForm);
    fixture.componentRef.setInput('save', (payload: TaskWrite) => saved.push(payload));
    fixture.componentRef.setInput('cancel', () => undefined);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const titleInput = root.querySelector('#tsk-title') as HTMLInputElement;
    titleInput.value = '  Nueva tarea  ';
    titleInput.dispatchEvent(new Event('input', { bubbles: true }));

    const dueInput = root.querySelector('#tsk-due') as HTMLInputElement;
    dueInput.value = '2026-12-31';
    dueInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const form = root.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await fixture.whenStable();

    expect(saved.length).toBe(1);
    expect(saved[0]).toEqual({
      user_id: null,
      title: 'Nueva tarea',
      description: null,
      price: 0,
      status: 'yellow',
      due_date: '2026-12-31',
    });
  });
});
