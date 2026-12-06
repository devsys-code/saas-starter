import { Injectable, signal } from '@angular/core';
import { en, es, type Locale, type TranslationKey } from './translations';

const LOCALE_KEY = 'app_locale';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly locale = signal<Locale>(this.readLocale());

  t(key: TranslationKey, params?: Record<string, string | number>): string {
    const template = this.locale() === 'en' ? en[key] : es[key];
    if (!params) return template;
    return template.replace(/\{(\w+)\}/g, (_match, name: string) => String(params[name] ?? ''));
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
    localStorage.setItem(LOCALE_KEY, locale);
    document.documentElement.lang = locale;
  }

  private readLocale(): Locale {
    return localStorage.getItem(LOCALE_KEY) === 'en' ? 'en' : 'es';
  }
}
