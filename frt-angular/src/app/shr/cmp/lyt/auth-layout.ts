import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { FullscreenToggle, LanguageToggle, ThemeToggle } from '../uix/header-actions';
import { AppIcon } from '../uix/icon';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, AppIcon, LanguageToggle, FullscreenToggle, ThemeToggle],
  template: `
    <div class="flex min-h-dvh flex-col bg-background text-foreground">
      <header class="flex h-10 shrink-0 items-center justify-end px-2.5">
        <div class="flex items-center gap-3">
          @if (screen() !== 'register') {
            <a
              routerLink="/register-tenant"
              class="group inline-flex h-[23px] w-[23px] shrink-0 cursor-pointer items-center justify-center rounded-md p-0 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground active:scale-95"
              [attr.aria-label]="i18n.t('header.registerTenant')"
              [title]="i18n.t('header.registerTenant')"
            >
              <app-icon name="building-2" [size]="15" />
            </a>
          }
          @if (screen() !== 'login') {
            <a
              routerLink="/login"
              class="group inline-flex h-[23px] w-[23px] shrink-0 cursor-pointer items-center justify-center rounded-md p-0 text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground active:scale-95"
              [attr.aria-label]="i18n.t('header.login')"
              [title]="i18n.t('header.login')"
            >
              <app-icon name="log-in" [size]="15" />
            </a>
          }
          <app-language-toggle />
          <app-fullscreen-toggle />
          <app-theme-toggle />
        </div>
      </header>
      <main class="flex flex-1 items-center justify-center p-4 pb-12">
        <ng-content />
      </main>
    </div>
  `,
})
export class AuthLayout {
  readonly i18n = inject(I18nService);
  readonly screen = input.required<'login' | 'register'>();
}
