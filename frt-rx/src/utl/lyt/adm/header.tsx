import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { type Locale, useI18n } from '../../../cor/i18n-context.ts';
import { useTheme } from '../../../cor/theme-context.ts';
import { authService } from '../../../mod/bse/bse.service.ts';
import { Icon, IconButton } from '../../uix/icon.tsx';
import { Modal } from '../../uix/modal.tsx';
import { MENU_ITEM_CLASS } from '../../ui/classes.ts';

export interface AppHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

const LOCALE_OPTIONS: ReadonlyArray<{ value: Locale; label: string }> = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
];

export function AppHeader({ sidebarOpen, onToggleSidebar }: AppHeaderProps) {
  const navigate = useNavigate();
  const { locale, setLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState<string | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);
  const userRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!langOpen && !userOpen) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langOpen && langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
      }
      if (userOpen && userRef.current && !userRef.current.contains(target)) {
        setUserOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [langOpen, userOpen]);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <>
      <header className="z-20 flex h-10 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <IconButton
            name={sidebarOpen ? 'close' : 'menu'}
            label={sidebarOpen ? t('layout.hideMenu') : t('layout.showMenu')}
            size={15}
            onClick={onToggleSidebar}
          />
          <div className="flex min-w-0 select-none items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
              <Icon name="layers" size={13} />
            </span>
            <span className="truncate text-sm font-bold tracking-tight text-foreground">
              CoreOps
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="relative" ref={langRef}>
            <IconButton
              name="languages"
              label={t('common.language')}
              size={15}
              aria-expanded={langOpen}
              aria-haspopup="menu"
              onClick={() => {
                setUserOpen(false);
                setLangOpen((prev) => !prev);
              }}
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

          <div className="relative" ref={userRef}>
            <IconButton
              name="user"
              label={t('layout.accountMenu')}
              size={15}
              aria-expanded={userOpen}
              aria-haspopup="menu"
              onClick={() => {
                setLangOpen(false);
                setUserOpen((prev) => !prev);
              }}
            />
            {userOpen ? (
              <div
                role="menu"
                className="animate-scale-in absolute right-0 z-50 mt-1.5 w-44 rounded-xl border border-border bg-popover py-1 text-popover-foreground shadow-lg"
              >
                <div className="py-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      setModalTitle(t('layout.accountInfo'));
                    }}
                    className={MENU_ITEM_CLASS}
                  >
                    <Icon name="info" size={14} className="text-muted" />
                    <span>{t('layout.info')}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      setModalTitle(t('layout.changePassword'));
                    }}
                    className={MENU_ITEM_CLASS}
                  >
                    <Icon name="keyRound" size={14} className="text-muted" />
                    <span>{t('layout.changePassword')}</span>
                  </button>
                </div>

                <div className="border-t border-border pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setUserOpen(false);
                      void authService.logout().finally(() => navigate('/login', { replace: true }));
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 px-3 py-1.5 text-left text-xs text-danger transition-colors hover:bg-danger/10"
                  >
                    <Icon name="logOut" size={14} />
                    <span>{t('layout.logout')}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <Modal
        open={modalTitle !== null}
        title={modalTitle ?? ''}
        maxWidthClass="max-w-sm"
        onClose={() => setModalTitle(null)}
      >
        <p className="py-4 text-center text-xs text-muted">
          {t('layout.notImplemented')}
        </p>
      </Modal>
    </>
  );
}
