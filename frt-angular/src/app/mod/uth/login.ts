import { Component, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, maxLength, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { I18nService } from '../../cor/i18n/i18n.service';
import { AuthService } from '../../cor/ser/auth.service';
import { normalizeApiError } from '../../cor/ser/errors';
import { AuthLayout } from '../../shr/cmp/lyt/auth-layout';
import { AppIcon } from '../../shr/cmp/uix/icon';

@Component({
  selector: 'app-login',
  imports: [FormField, FormRoot, AuthLayout, AppIcon],
  template: `
    <app-auth-layout screen="login">
      <div class="w-full max-w-sm rounded-xl border border-border bg-card p-6 text-card-foreground shadow-md dark:shadow-xl dark:shadow-black/50">
        <div class="space-y-4">
          <h1 class="text-center text-xl font-bold leading-tight tracking-tight text-foreground">
            {{ i18n.t('auth.loginTitle') }}
          </h1>
          @if (error()) {
            <p role="alert" class="text-xs text-danger">{{ error() }}</p>
          }
          <form [formRoot]="loginForm" class="space-y-3">
            <label class="block text-xs">
              <span class="sr-only">{{ i18n.t('auth.emailLabel') }}</span>
              <span class="relative flex items-center">
                <input
                  class="h-[25px] w-full rounded-md border border-input bg-slate-50 px-2.5 py-0 pr-8 text-xs leading-none text-foreground placeholder:text-muted focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-secondary"
                  type="email"
                  autocomplete="email"
                  [formField]="loginForm.email"
                  [placeholder]="i18n.t('auth.emailPlaceholder')"
                />
                <span class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted-foreground">
                  <app-icon name="user" [size]="14" />
                </span>
              </span>
            </label>
            <label class="block text-xs">
              <span class="sr-only">{{ i18n.t('auth.passwordLabel') }}</span>
              <span class="relative flex items-center">
                <input
                  class="h-[25px] w-full rounded-md border border-input bg-slate-50 px-2.5 py-0 pr-8 text-xs leading-none text-foreground placeholder:text-muted focus:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 dark:bg-secondary"
                  [type]="showPassword() ? 'text' : 'password'"
                  autocomplete="current-password"
                  [formField]="loginForm.password"
                  [placeholder]="i18n.t('auth.passwordPlaceholder')"
                />
                <span class="absolute inset-y-0 right-0 flex items-center pr-2.5 text-muted-foreground">
                  <button
                    type="button"
                    class="inline-flex cursor-pointer items-center justify-center rounded-sm bg-transparent p-0 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    [attr.aria-label]="showPassword() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
                    [title]="showPassword() ? i18n.t('auth.hidePassword') : i18n.t('auth.showPassword')"
                    [attr.aria-pressed]="showPassword()"
                    (click)="showPassword.update((value) => !value)"
                  >
                    <app-icon [name]="showPassword() ? 'eye-off' : 'eye'" [size]="15" />
                  </button>
                </span>
              </span>
            </label>
            <button
              type="submit"
              class="inline-flex h-[25px] w-full items-center justify-center rounded bg-primary px-3.5 text-xs font-semibold leading-none text-primary-foreground shadow-xs disabled:pointer-events-none disabled:opacity-50"
              [disabled]="loginForm().submitting()"
            >
              {{ i18n.t('auth.loginTitle') }}
            </button>
          </form>
        </div>
      </div>
    </app-auth-layout>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
  readonly error = signal<string | null>(null);
  readonly showPassword = signal(false);
  private readonly model = signal({ email: '', password: '' });
  readonly loginForm = form(
    this.model,
    (path) => {
      required(path.email);
      maxLength(path.email, 150);
      required(path.password);
      maxLength(path.password, 128);
    },
    {
      submission: {
        action: async () => {
          this.error.set(null);
          const value = this.model();
          try {
            await firstValueFrom(this.auth.login(value.email, value.password));
            void this.router.navigateByUrl('/');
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
