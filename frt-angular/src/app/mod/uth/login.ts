import { Component, inject, signal } from '@angular/core';
import { form, FormField, maxLength, required, submit } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { I18nService } from '../../cor/i18n/i18n.service';
import { AuthService } from '../../cor/ser/auth.service';
import { normalizeApiError } from '../../cor/ser/errors';
import { ThemeService } from '../../cor/ser/theme.service';

@Component({
  selector: 'app-login',
  imports: [FormField, RouterLink],
  template: `
    <main class="flex min-h-dvh items-center justify-center bg-background p-4">
      <form class="w-full max-w-sm space-y-3 rounded-lg border border-border bg-card p-4" (submit)="onSubmit($event)">
        <div class="flex justify-end">
          <button type="button" class="h-[25px] px-2 text-xs text-muted" (click)="theme.toggle()">{{ theme.dark() ? i18n.t('header.themeLight') : i18n.t('header.themeDark') }}</button>
        </div>
        <h1 class="text-center text-xl font-bold">{{ i18n.t('auth.loginTitle') }}</h1>
        @if (error()) {
          <p role="alert" class="text-xs text-danger">{{ error() }}</p>
        }
        <label class="block text-xs">
          <span class="sr-only">{{ i18n.t('auth.emailLabel') }}</span>
          <input class="h-[25px] w-full rounded-md border border-input bg-surface px-2 text-xs" type="email" autocomplete="email" [formField]="loginForm.email" [placeholder]="i18n.t('auth.emailPlaceholder')" />
        </label>
        <label class="block text-xs">
          <span class="sr-only">{{ i18n.t('auth.passwordLabel') }}</span>
          <input class="h-[25px] w-full rounded-md border border-input bg-surface px-2 text-xs" type="password" autocomplete="current-password" [formField]="loginForm.password" [placeholder]="i18n.t('auth.passwordPlaceholder')" />
        </label>
        <button type="submit" class="h-[25px] w-full rounded-md bg-primary text-xs font-semibold text-primary-foreground" [disabled]="pending()">
          {{ i18n.t('auth.loginTitle') }}
        </button>
        <a routerLink="/register-tenant" class="block text-center text-xs text-primary">{{ i18n.t('header.registerTenant') }}</a>
      </form>
    </main>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
  readonly error = signal<string | null>(null);
  readonly pending = signal(false);
  private readonly model = signal({ email: '', password: '' });
  readonly loginForm = form(this.model, (path) => {
    required(path.email);
    maxLength(path.email, 150);
    required(path.password);
    maxLength(path.password, 128);
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    void submit(this.loginForm).then((ok) => {
      if (!ok) return;
      this.pending.set(true);
      this.error.set(null);
      const value = this.model();
      this.auth.login(value.email, value.password).subscribe({
        next: () => {
          this.pending.set(false);
          void this.router.navigateByUrl('/');
        },
        error: (err: unknown) => {
          this.pending.set(false);
          this.error.set(normalizeApiError(err).message);
        },
      });
    });
  }
}
