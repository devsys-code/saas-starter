import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { environment } from '../../../environments/environment';
import { I18nService } from '../../cor/i18n/i18n.service';
import { normalizeApiError } from '../../cor/ser/errors';

@Component({
  selector: 'app-register-tenant',
  imports: [FormField, RouterLink],
  template: `
    <main class="flex min-h-dvh items-center justify-center bg-background p-4">
      <form class="w-full max-w-sm space-y-3 rounded-lg border border-border bg-card p-4" (submit)="onSubmit($event)">
        <h1 class="text-center text-xl font-bold">{{ i18n.t('auth.registerTenantTitle') }}</h1>
        @if (error()) {
          <p role="alert" class="text-xs text-danger">{{ error() }}</p>
        }
        <label class="block text-xs">
          {{ i18n.t('tnt.name') }}
          <input class="mt-1 h-[25px] w-full rounded-md border border-input bg-surface px-2 text-xs" [formField]="tenantForm.name" />
        </label>
        <label class="block text-xs">
          {{ i18n.t('tnt.slug') }}
          <input class="mt-1 h-[25px] w-full rounded-md border border-input bg-surface px-2 text-xs" [formField]="tenantForm.slug" />
          <span class="text-muted">{{ i18n.t('tnt.slugHintShort') }}</span>
        </label>
        <button type="submit" class="h-[25px] w-full rounded-md bg-primary text-xs font-semibold text-primary-foreground">{{ i18n.t('auth.registerTenantSubmit') }}</button>
        <a routerLink="/login" class="block text-center text-xs text-primary">{{ i18n.t('header.login') }}</a>
      </form>
    </main>
  `,
})
export class RegisterTenantPage {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
  readonly error = signal<string | null>(null);
  private readonly model = signal({ name: '', slug: '' });
  readonly tenantForm = form(this.model, (path) => {
    required(path.name);
    maxLength(path.name, 120);
    required(path.slug);
    maxLength(path.slug, 80);
    pattern(path.slug, /^[a-z0-9-]+$/);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.tenantForm).then((ok) => {
      if (!ok) return;
      const value = this.model();
      this.http
        .post(`${environment.apiUrl}/tenant/create`, { name: value.name.trim(), slug: value.slug.trim() })
        .subscribe({
          next: () => void this.router.navigateByUrl('/login'),
          error: (err: unknown) => this.error.set(normalizeApiError(err).message),
        });
    });
  }
}
