import { Check, Languages, Maximize, Minimize, Moon, Sun } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '../../../cor/i18n/i18n.context.tsx';
import type { Locale } from '../../../cor/i18n/translations.ts';
import { useClickOutside } from '../../utl/hks/useClickOutside.ts';
import { Icon, IconButton } from './icon.tsx';

const getInitialDark = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('theme') === 'dark';
};

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; labelKey: 'header.langEs' | 'header.langEn' }> = [
  { value: 'es', labelKey: 'header.langEs' },
  { value: 'en', labelKey: 'header.langEn' },
];

export const LanguageToggle = () => {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useClickOutside(dropdownRef, () => setOpen(false), open);

  return (
    <div className="relative" ref={dropdownRef}>
      <IconButton
        icon={Languages}
        label={t('header.language')}
        size={15}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
      />

      {open ? (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-36 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg py-1 z-50 animate-scale-in"
        >
          {LOCALE_OPTIONS.map((opt) => {
            const active = locale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="menuitem"
                onClick={() => {
                  setLocale(opt.value);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs transition-colors cursor-pointer text-left ${
                  active
                    ? 'font-medium text-primary hover:bg-primary/10'
                    : 'text-foreground hover:bg-accent'
                }`}
              >
                <span>{t(opt.labelKey)}</span>
                {active ? <Icon icon={Check} size={13} className="text-primary" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};

export const ThemeToggle = () => {
  const { t } = useI18n();
  const [isDark, setIsDark] = useState(getInitialDark);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  return (
    <IconButton
      icon={isDark ? Sun : Moon}
      label={isDark ? t('header.themeLight') : t('header.themeDark')}
      size={15}
      onClick={() => setIsDark((prev) => !prev)}
    />
  );
};

export const FullscreenToggle = () => {
  const { t } = useI18n();
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleChange);
    return () => document.removeEventListener('fullscreenchange', handleChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <IconButton
      icon={isFullscreen ? Minimize : Maximize}
      label={isFullscreen ? t('header.fullscreenExit') : t('header.fullscreenEnter')}
      size={15}
      onClick={toggleFullscreen}
    />
  );
};

export interface HeaderActionsProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export const HeaderActions = ({ title, children }: HeaderActionsProps) => {
  return (
    <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-0.5">
      <div className="min-w-0">
        <h1 className="truncate text-sm font-semibold leading-tight text-foreground">{title}</h1>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-1.5">{children}</div> : null}
    </div>
  );
};
