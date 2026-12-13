import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { type Locale, useI18n } from '../../../cor/i18n-context.ts';
import { useTheme } from '../../../cor/theme-context.ts';
import { Icon, IconButton } from '../../uix/icon.tsx';

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

export function BseHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { locale, setLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement | null>(null);

  const isRegister = location.pathname.startsWith('/register');

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!langOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [langOpen]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="z-20 flex h-10 shrink-0 items-center justify-end gap-3 bg-transparent px-2.5">
      <div className="flex shrink-0 items-center gap-3">
        <div className="relative" ref={langRef}>
          <IconButton
            name="languages"
            label={t('common.language')}
            size={15}
            aria-expanded={langOpen}
            aria-haspopup="menu"
            onClick={() => setLangOpen((prev) => !prev)}
          />
          {langOpen ? (
            <div
              role="menu"
              className="animate-scale-in absolute right-0 z-50 mt-1.5 w-36 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg"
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
                      setLangOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'font-medium text-primary hover:bg-primary/10'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {active ? <Icon name="check" size={13} className="text-primary" /> : null}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        <IconButton
          name={isFullscreen ? 'minimize' : 'maximize'}
          label={isFullscreen ? t('layout.exitFullscreen') : t('layout.fullscreen')}
          size={15}
          onClick={toggleFullscreen}
        />

        <IconButton
          name={theme === 'dark' ? 'sun' : 'moon'}
          label={t('common.theme')}
          size={15}
          onClick={toggleTheme}
        />

        <IconButton
          name={isRegister ? 'logIn' : 'userPlus'}
          label={isRegister ? t('auth.goLogin') : t('auth.goRegister')}
          size={15}
          onClick={() => void navigate(isRegister ? '/login' : '/register')}
        />
      </div>
    </header>
  );
}
