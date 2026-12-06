import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { I18nService } from '../../../cor/i18n/i18n.service';
import { AuthService } from '../../../cor/ser/auth.service';
import { FullscreenToggle, LanguageToggle, ThemeToggle } from '../uix/header-actions';
import { AppIcon } from '../uix/icon';
import { IconButton } from '../uix/icon-button';

@Component({
  selector: 'app-admin-header',
  imports: [AppIcon, IconButton, LanguageToggle, FullscreenToggle, ThemeToggle],
  host: {
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <header class="z-20 flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-2.5">
      <div class="flex min-w-0 items-center gap-2">
        <app-icon-button
          [icon]="sidebarOpen() ? 'x' : 'menu'"
          [label]="sidebarOpen() ? i18n.t('header.hideSidebar') : i18n.t('header.showSidebar')"
          [size]="15"
          (clicked)="toggleSidebar.emit()"
        />

        <div class="flex min-w-0 select-none items-center gap-2">
          <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
            <app-icon name="layers" [size]="13" />
          </span>
          <span class="truncate text-sm font-bold tracking-tight text-foreground">
            TEST001 Admin
          </span>
        </div>
      </div>

      <div class="flex shrink-0 items-center gap-3">
        <app-language-toggle />
        <app-fullscreen-toggle />
        <app-theme-toggle />

        @if (auth.user()) {
          <div class="relative" #dropdownEl>
            <app-icon-button
              icon="user"
              [label]="i18n.t('header.accountMenu')"
              [size]="15"
              [expanded]="accountMenuOpen()"
              hasPopup="menu"
              (clicked)="toggleAccountMenu($event)"
            />

            @if (accountMenuOpen()) {
              <div
                role="menu"
                class="absolute right-0 z-50 mt-1.5 w-44 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg animate-scale-in"
              >
                <div class="py-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    (click)="openInfo()"
                    class="flex w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <app-icon name="info" [size]="14" class="text-muted" />
                    <span>{{ i18n.t('header.info') }}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    (click)="openPassword()"
                    class="flex w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <app-icon name="key-round" [size]="14" class="text-muted" />
                    <span>{{ i18n.t('header.password') }}</span>
                  </button>
                </div>

                <div class="border-t border-border pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    (click)="signOut()"
                    class="flex w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left text-xs text-danger transition-colors hover:bg-danger/10"
                  >
                    <app-icon name="log-out" [size]="14" />
                    <span>{{ i18n.t('header.logout') }}</span>
                  </button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </header>
  `,
})
export class AdminHeader {
  readonly auth = inject(AuthService);
  readonly i18n = inject(I18nService);
  private readonly router = inject(Router);

  readonly sidebarOpen = input.required<boolean>();
  readonly toggleSidebar = output<void>();
  readonly openAccountInfo = output<void>();
  readonly openChangePassword = output<void>();

  protected readonly accountMenuOpen = signal(false);
  private readonly dropdownRef = viewChild<ElementRef<HTMLElement>>('dropdownEl');

  protected toggleAccountMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.accountMenuOpen.update((prev) => !prev);
  }

  protected openInfo(): void {
    this.accountMenuOpen.set(false);
    this.openAccountInfo.emit();
  }

  protected openPassword(): void {
    this.accountMenuOpen.set(false);
    this.openChangePassword.emit();
  }

  protected signOut(): void {
    this.accountMenuOpen.set(false);
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }

  protected onDocumentClick(event: MouseEvent): void {
    if (!this.accountMenuOpen()) return;
    const container = this.dropdownRef()?.nativeElement;
    if (container && event.target instanceof Node && container.contains(event.target)) return;
    this.accountMenuOpen.set(false);
  }
}
