import { Component, ElementRef, inject, input, output, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ENV } from '../../../../cor/env';
import { I18n, type Locale } from '../../../../cor/i18n';
import { Theme } from '../../../../cor/theme';
import { BseService } from '../../../../mod/bse/bse.service';
import { Icon } from '../../../uix/icon/icon';
import { IconButton } from '../../../uix/icon-button/icon-button';
import { Modal } from '../../../uix/modal/modal';
import { MENU_ITEM_CLASS } from '../../../ui/classes';

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

@Component({
  selector: 'app-header',
  imports: [Icon, IconButton, Modal],
  host: {
    '(document:fullscreenchange)': 'onFullscreenChange()',
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './header.html',
})
export class Header {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly router = inject(Router);
  private readonly bseService = inject(BseService);

  readonly sidebarOpen = input(true);
  readonly toggleSidebar = output<void>();

  protected readonly appName = ENV.appName;
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(Theme);
  protected readonly localeOptions = LOCALE_OPTIONS;
  protected readonly menuItemClass = MENU_ITEM_CLASS;

  protected readonly isFullscreen = signal(false);
  protected readonly langOpen = signal(false);
  protected readonly userOpen = signal(false);
  protected readonly modalTitle = signal<string | null>(null);

  protected onFullscreenChange(): void {
    this.isFullscreen.set(Boolean(document.fullscreenElement));
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.langOpen.set(false);
      this.userOpen.set(false);
    }
  }

  protected toggleLangMenu(): void {
    this.userOpen.set(false);
    this.langOpen.update((v) => !v);
  }

  protected selectLocale(value: Locale): void {
    this.i18n.setLocale(value);
    this.langOpen.set(false);
  }

  protected toggleUserMenu(): void {
    this.langOpen.set(false);
    this.userOpen.update((v) => !v);
  }

  protected openUserModal(title: string): void {
    this.userOpen.set(false);
    this.modalTitle.set(title);
  }

  protected handleLogout(): void {
    this.userOpen.set(false);
    void this.bseService.logout().finally(() => this.router.navigateByUrl('/login', { replaceUrl: true }));
  }

  protected toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }
}
