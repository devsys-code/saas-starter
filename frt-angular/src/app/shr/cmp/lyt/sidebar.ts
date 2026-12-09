import { Component, computed, inject, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { TranslationKey } from '../../../cor/i18n/translations';
import { AuthService } from '../../../cor/ser/auth.service';
import { APP_POLICY, hasAllowedRole, type UserRole } from '../../../cor/ser/models';
import { shortUuid } from '../../utl/format.utl';
import { AppIcon, type LucideName } from '../uix/icon';

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideName;
  allowedRoles: readonly UserRole[];
}

interface NavGroup {
  labelKey: TranslationKey;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    labelKey: 'nav.groupPlatform',
    items: [
      { to: '/tenants', labelKey: 'nav.tenants', icon: 'building-2', allowedRoles: APP_POLICY.tenantOnly },
      {
        to: '/subscriptions',
        labelKey: 'nav.subscriptions',
        icon: 'file-spreadsheet',
        allowedRoles: APP_POLICY.tenantOnly,
      },
      { to: '/payments', labelKey: 'nav.payments', icon: 'credit-card', allowedRoles: APP_POLICY.tenantOnly },
      { to: '/currencies', labelKey: 'nav.currencies', icon: 'layers', allowedRoles: APP_POLICY.read },
      { to: '/exchange-rates', labelKey: 'nav.exchangeRates', icon: 'credit-card', allowedRoles: APP_POLICY.read },
    ],
  },
  {
    labelKey: 'nav.groupAdmin',
    items: [
      { to: '/users', labelKey: 'nav.users', icon: 'shield-check', allowedRoles: APP_POLICY.read },
      { to: '/people', labelKey: 'nav.people', icon: 'users', allowedRoles: APP_POLICY.read },
      { to: '/tasks', labelKey: 'nav.tasks', icon: 'check-square', allowedRoles: APP_POLICY.read },
    ],
  },
  {
    labelKey: 'nav.groupAccount',
    items: [{ to: '/profile', labelKey: 'nav.profile', icon: 'user-circle', allowedRoles: APP_POLICY.read }],
  },
];

@Component({
  selector: 'app-admin-sidebar-content',
  imports: [RouterLink, RouterLinkActive, AppIcon],
  template: `
    <div class="flex h-full flex-col justify-between p-2">
      <nav [attr.aria-label]="i18n.t('nav.ariaLabel')" class="space-y-3">
        @for (group of visibleGroups(); track group.labelKey) {
          <div class="space-y-1">
            <p class="px-2.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
              {{ i18n.t(group.labelKey) }}
            </p>
            <div class="space-y-0.5">
              @for (item of group.items; track item.to) {
                <a
                  [routerLink]="item.to"
                  routerLinkActive
                  #rla="routerLinkActive"
                  (click)="navigated.emit()"
                  [class]="
                    'flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ' +
                    (rla.isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-sidebar-foreground/80 hover:bg-accent hover:text-foreground')
                  "
                >
                  <app-icon [name]="item.icon" [size]="14" />
                  <span class="truncate">{{ i18n.t(item.labelKey) }}</span>
                </a>
              }
            </div>
          </div>
        }
      </nav>

      @if (auth.user(); as user) {
        <div class="border-t border-border pt-3">
          <div class="rounded-lg border border-border bg-secondary/70 px-2.5 py-2">
            <div class="flex items-center gap-1.5 text-[10px] text-muted">
              <app-icon name="building-2" [size]="12" />
              <span class="font-semibold uppercase tracking-wider">{{ i18n.t('nav.tenantLabel') }}</span>
            </div>
            <p class="mt-1 truncate text-xs font-medium text-foreground">{{ user.email }}</p>
            <p class="font-mono text-[11px] text-muted" [title]="user.tenant_id">
              {{ shortUuid(user.tenant_id) }}
            </p>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminSidebarContent {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  readonly navigated = output<void>();
  protected readonly shortUuid = shortUuid;

  protected readonly visibleGroups = computed(() => {
    const role = this.auth.user()?.role;
    return NAV_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => hasAllowedRole(role, item.allowedRoles)),
    })).filter((group) => group.items.length > 0);
  });
}

@Component({
  selector: 'app-admin-sidebar',
  imports: [AdminSidebarContent],
  template: `
    <aside
      class="hidden h-full shrink-0 overflow-hidden border-r border-border bg-sidebar text-sidebar-foreground transition-all duration-200 md:block"
      [class.w-48]="open()"
      [class.w-0]="!open()"
      [class.border-r-0]="!open()"
    >
      <div class="global-scroll h-full w-48 overflow-y-auto">
        <app-admin-sidebar-content />
      </div>
    </aside>

    @if (mobileOpen()) {
      <div class="fixed inset-0 z-40 flex md:hidden">
        <button
          type="button"
          [attr.aria-label]="i18n.t('header.closeMenu')"
          class="fixed inset-0 cursor-default bg-black/40 backdrop-blur-[1px]"
          (click)="closeMobile.emit()"
        ></button>
        <aside class="global-scroll relative z-50 h-full w-60 max-w-[80vw] overflow-y-auto border-r border-border bg-sidebar text-sidebar-foreground shadow-xl">
          <app-admin-sidebar-content (navigated)="closeMobile.emit()" />
        </aside>
      </div>
    }
  `,
})
export class AdminSidebar {
  readonly i18n = inject(I18nService);
  readonly open = input.required<boolean>();
  readonly mobileOpen = input.required<boolean>();
  readonly closeMobile = output<void>();
}
