import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { I18nService } from '../../cor/i18n/i18n.service';
import type { TranslationKey } from '../../cor/i18n/translations';
import { AuthService } from '../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole, type UserRole } from '../../cor/ser/models';
import { ThemeService } from '../../cor/ser/theme.service';

interface NavItem {
  to: string;
  label: TranslationKey;
  roles: readonly UserRole[];
}

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="flex h-dvh bg-background text-foreground">
      <aside class="hidden w-48 shrink-0 flex-col border-r border-border bg-sidebar p-2 md:flex">
        <nav [attr.aria-label]="i18n.t('nav.ariaLabel')" class="space-y-2">
          @for (item of visibleNav(); track item.to) {
            <a
              [routerLink]="item.to"
              routerLinkActive="bg-primary text-primary-foreground"
              class="block rounded-md px-2 py-1 text-xs text-sidebar-foreground hover:bg-accent"
            >{{ i18n.t(item.label) }}</a>
          }
        </nav>
        @if (auth.user(); as user) {
          <p class="mt-auto truncate border-t border-border pt-2 text-xs text-muted">{{ user.email }}</p>
        }
      </aside>
      <div class="flex min-w-0 flex-1 flex-col">
        <header class="flex h-10 items-center justify-end gap-2 border-b border-border bg-surface px-3">
          <button type="button" class="h-[25px] rounded border border-border px-2 text-xs" (click)="i18n.setLocale(i18n.locale() === 'es' ? 'en' : 'es')">
            {{ i18n.locale() === 'es' ? i18n.t('header.langEn') : i18n.t('header.langEs') }}
          </button>
          <button type="button" class="h-[25px] rounded border border-border px-2 text-xs" (click)="theme.toggle()" [attr.aria-label]="theme.dark() ? i18n.t('header.themeLight') : i18n.t('header.themeDark')">
            {{ theme.dark() ? i18n.t('header.themeLight') : i18n.t('header.themeDark') }}
          </button>
          <button type="button" class="h-[25px] rounded border border-border px-2 text-xs" (click)="signOut()">{{ i18n.t('header.logout') }}</button>
        </header>
        <main class="min-h-0 flex-1 p-3">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
})
export class Shell {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  private readonly items: NavItem[] = [
    { to: '/tenants', label: 'nav.tenants', roles: APP_POLICY.tenantOnly },
    { to: '/subscriptions', label: 'nav.subscriptions', roles: APP_POLICY.tenantOnly },
    { to: '/payments', label: 'nav.payments', roles: APP_POLICY.tenantOnly },
    { to: '/users', label: 'nav.users', roles: APP_POLICY.read },
    { to: '/people', label: 'nav.people', roles: APP_POLICY.read },
    { to: '/tasks', label: 'nav.tasks', roles: APP_POLICY.read },
    { to: '/profile', label: 'nav.profile', roles: APP_POLICY.read },
  ];

  visibleNav(): NavItem[] {
    return this.items.filter((item) => hasAllowedRole(this.auth.user()?.role, item.roles));
  }

  signOut(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
