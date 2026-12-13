import { Component, computed, ElementRef, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { I18n, type Locale } from '../../../../cor/i18n';
import { Theme } from '../../../../cor/theme';
import { Icon } from '../../../uix/icon/icon';
import { IconButton } from '../../../uix/icon-button/icon-button';

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

@Component({
  selector: 'app-bse-header',
  imports: [Icon, IconButton],
  host: {
    '(document:fullscreenchange)': 'onFullscreenChange()',
    '(window:mousedown)': 'onOutsideClick($event)',
  },
  templateUrl: './header.html',
})
export class BseHeader {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly router = inject(Router);

  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(Theme);
  protected readonly localeOptions = LOCALE_OPTIONS;

  protected readonly isFullscreen = signal(false);
  protected readonly langOpen = signal(false);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isRegister = computed(() => this.currentUrl().startsWith('/register'));

  protected onFullscreenChange(): void {
    this.isFullscreen.set(Boolean(document.fullscreenElement));
  }

  protected onOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.langOpen.set(false);
    }
  }

  protected toggleLangMenu(): void {
    this.langOpen.update((v) => !v);
  }

  protected selectLocale(value: Locale): void {
    this.i18n.setLocale(value);
    this.langOpen.set(false);
  }

  protected toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }

  protected navigateContext(): void {
    void this.router.navigateByUrl(this.isRegister() ? '/login' : '/register');
  }
}
