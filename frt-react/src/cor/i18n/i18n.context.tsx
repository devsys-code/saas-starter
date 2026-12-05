import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { translate, type Locale, type TranslationKey } from './translations.ts';

const LOCALE_STORAGE_KEY = 'app_locale';

const getInitialLocale = (): Locale => {
  if (typeof window === 'undefined') return 'es';
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  return stored === 'en' ? 'en' : 'es';
};

export type TranslateFn = (
  key: TranslationKey,
  vars?: Record<string, string | number>,
) => string;

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslateFn;
}

const fallbackTranslate: TranslateFn = (key, vars) => translate('es', key, vars);

const I18nContext = createContext<I18nContextValue>({
  locale: 'es',
  setLocale: () => {},
  t: fallbackTranslate,
});

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [locale, setLocaleState] = useState<Locale>(getInitialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
  };

  const t: TranslateFn = (key, vars) => translate(locale, key, vars);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useI18n = (): I18nContextValue => useContext(I18nContext);
