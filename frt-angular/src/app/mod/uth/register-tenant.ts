import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, pattern, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { I18nService } from '../../cor/i18n/i18n.service';
import { normalizeApiError } from '../../cor/ser/errors';
import { AuthLayout } from '../../shr/cmp/lyt/auth-layout';
import { AppIcon } from '../../shr/cmp/uix/icon';

@Component({
  selector: 'app-register-tenant',
  imports: [FormField, FormRoot, AuthLayout, AppIcon],
  template: `
    <app-auth-layout screen="register">
      <div class="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-card-foreground shadow-md dark:shadow-xl dark:shadow-black/50">
        <div class="space-y-4">
          <h1 class="text-center text-xl font-bold leading-tight tracking-tight text-foreground">
            {{ i18n.t('auth.registerTenantTitle') }}
          </h1>
          @if (error()) {
            <p role="alert" class="text-xs text-danger">{{ error() }}</p>
          }
          <form [formRoot]="tenantForm" class="space-y-2">
            <label class="block text-xs">
              {{ i18n.t('tnt.name') }}
              <span class="relative mt-1 flex items-center">
                <input
                  class="h-[25px] w-full rounded-md border border-input bg-slate-50 px-2.5 py-0 pr-8 text-xs leading-none text-foreground placeholder:text-muted focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-secondary"
                  [formField]="tenantForm.name"
                  placeholder="Acme Corp"
                />
                <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted-foreground">
                  <app-icon name="building-2" [size]="14" />
                </span>
              </span>
            </label>
            <label class="block text-xs">
              {{ i18n.t('tnt.slug') }}
              <input
                class="mt-1 h-[25px] w-full rounded-md border border-input bg-slate-50 px-2.5 py-0 text-xs leading-none text-foreground placeholder:text-muted focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-secondary"
                [formField]="tenantForm.slug"
                placeholder="acme-corp"
              />
              <span class="text-muted">{{ i18n.t('tnt.slugHintShort') }}</span>
            </label>
            <button
              type="submit"
              class="inline-flex h-[25px] w-full items-center justify-center rounded bg-primary px-3.5 text-xs font-semibold leading-none text-primary-foreground shadow-xs disabled:pointer-events-none disabled:opacity-50"
              [disabled]="tenantForm().submitting()"
            >
              {{ i18n.t('auth.registerTenantSubmit') }}
            </button>
          </form>
        </div>
      </div>
    </app-auth-layout>
  `,
})
export class RegisterTenantPage {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
  readonly error = signal<string | null>(null);
  private readonly model = signal({ name: '', slug: '' });
  readonly tenantForm = form(
    this.model,
    (path) => {
      required(path.name);
      maxLength(path.name, 120);
      required(path.slug);
      maxLength(path.slug, 80);
      pattern(path.slug, /^[a-z0-9-]+$/);
    },
    {
      submission: {
        action: async () => {
          this.error.set(null);
          const value = this.model();
          try {
            await firstValueFrom(
              this.http.post(`${environment.apiUrl}/tenant/create`, {
                name: value.name.trim(),
                slug: value.slug.trim(),
              }),
            );
            void this.router.navigateByUrl('/login');
            return;
          } catch (err: unknown) {
            const message = normalizeApiError(err).message;
            this.error.set(message);
            return { kind: 'serverError', message };
          }
        },
      },
    },
  );
}
