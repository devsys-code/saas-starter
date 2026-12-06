import { Component, DestroyRef, ElementRef, inject, signal } from '@angular/core';
import { I18nService } from '../../../cor/i18n/i18n.service';
import type { Locale } from '../../../cor/i18n/translations';
import { ThemeService } from '../../../cor/ser/theme.service';
import { AppIcon } from './icon';
import { IconButton } from './icon-button';

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; labelKey: 'header.langEs' | 'header.langEn' }> = [
  { value: 'es', labelKey: 'header.langEs' },
  { value: 'en', labelKey: 'header.langEn' },
];

@Component({
  selector: 'app-language-toggle',
  imports: [AppIcon, IconButton],
  host: {
    class: 'relative',
    '(document:click)': 'onDocumentClick($event)',
  },
  template: `
    <app-icon-button
      icon="languages"
      [label]="i18n.t('header.language')"
      [size]="15"
      [expanded]="open()"
      hasPopup="menu"
      (clicked)="toggle($event)"
    />
    @if (open()) {
      <div
        role="menu"
        class="absolute right-0 z-50 mt-1.5 w-36 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg animate-scale-in"
      >
        @for (opt of locales; track opt.value) {
          <button
            type="button"
            role="menuitem"
            class="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-left text-xs transition-colors"
            [class.font-medium]="i18n.locale() === opt.value"
            [class.text-primary]="i18n.locale() === opt.value"
            [class.hover:bg-primary/10]="i18n.locale() === opt.value"
            [class.text-foreground]="i18n.locale() !== opt.value"
            [class.hover:bg-accent]="i18n.locale() !== opt.value"
            (click)="choose(opt.value)"
          >
            <span>{{ i18n.t(opt.labelKey) }}</span>
            @if (i18n.locale() === opt.value) {
              <app-icon name="check" [size]="13" />
            }
          </button>
        }
      </div>
    }
  `,
})
export class LanguageToggle {
  readonly i18n = inject(I18nService);
  private readonly host = inject(ElementRef<HTMLElement>);
  readonly open = signal(false);
  readonly locales = LOCALE_OPTIONS;

  toggle(event: MouseEvent): void {
    event.stopPropagation();
    this.open.update((value) => !value);
  }

  choose(locale: Locale): void {
    this.i18n.setLocale(locale);
    this.open.set(false);
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.open()) return;
    const target = event.target;
    if (target instanceof Node && this.host.nativeElement.contains(target)) return;
    this.open.set(false);
  }
}

@Component({
  selector: 'app-theme-toggle',
  imports: [IconButton],
  template: `
    <app-icon-button
      [icon]="theme.dark() ? 'sun' : 'moon'"
      [label]="theme.dark() ? i18n.t('header.themeLight') : i18n.t('header.themeDark')"
      [size]="15"
      (clicked)="theme.toggle()"
    />
  `,
})
export class ThemeToggle {
  readonly i18n = inject(I18nService);
  readonly theme = inject(ThemeService);
}

@Component({
  selector: 'app-fullscreen-toggle',
  imports: [IconButton],
  template: `
    <app-icon-button
      [icon]="fullscreen() ? 'minimize' : 'maximize'"
      [label]="fullscreen() ? i18n.t('header.fullscreenExit') : i18n.t('header.fullscreenEnter')"
      [size]="15"
      (clicked)="toggle()"
    />
  `,
})
export class FullscreenToggle {
  readonly i18n = inject(I18nService);
  readonly fullscreen = signal(typeof document !== 'undefined' && Boolean(document.fullscreenElement));

  constructor() {
    const onChange = () => this.fullscreen.set(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    inject(DestroyRef).onDestroy(() => document.removeEventListener('fullscreenchange', onChange));
  }

  toggle(): void {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      void document.exitFullscreen?.().catch(() => undefined);
    }
  }
}
