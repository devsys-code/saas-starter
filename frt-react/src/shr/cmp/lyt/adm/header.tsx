import { Info, KeyRound, Layers, LogOut, Menu, User, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { useI18n } from '../../../../cor/i18n/i18n.context.tsx';
import { useAuth } from '../../../../mod/uth/uth.context.tsx';
import { useClickOutside } from '../../../utl/hks/useClickOutside.ts';
import { FullscreenToggle, LanguageToggle, ThemeToggle } from '../../uix/header-actions.tsx';
import { Icon, IconButton } from '../../uix/icon.tsx';

export interface AdminHeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenAccountInfo: () => void;
  onOpenChangePassword: () => void;
}

export const AdminHeader = ({
  sidebarOpen,
  onToggleSidebar,
  onOpenAccountInfo,
  onOpenChangePassword,
}: AdminHeaderProps) => {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useClickOutside(dropdownRef, () => setAccountMenuOpen(false), accountMenuOpen);

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    await logout().catch(() => {});
  };

  return (
    <header className="h-10 bg-surface border-b border-border px-2.5 flex items-center justify-between gap-3 shrink-0 z-20">
      <div className="flex items-center gap-2 min-w-0">
        <IconButton
          icon={sidebarOpen ? X : Menu}
          label={sidebarOpen ? t('header.hideSidebar') : t('header.showSidebar')}
          size={15}
          onClick={onToggleSidebar}
        />

        <div className="flex items-center gap-2 select-none min-w-0">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-xs">
            <Icon icon={Layers} size={13} />
          </span>
          <span className="truncate font-bold tracking-tight text-sm text-foreground">
            TEST001 Admin
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <LanguageToggle />
        <FullscreenToggle />
        <ThemeToggle />

        {user ? (
          <div className="relative" ref={dropdownRef}>
            <IconButton
              icon={User}
              label={t('header.accountMenu')}
              size={15}
              aria-expanded={accountMenuOpen}
              aria-haspopup="menu"
              onClick={() => setAccountMenuOpen((prev) => !prev)}
            />

            {accountMenuOpen ? (
              <div
                role="menu"
                className="absolute right-0 mt-1.5 w-44 rounded-xl border border-border bg-popover text-popover-foreground shadow-lg py-1 z-50 animate-scale-in"
              >
                <div className="py-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenAccountInfo();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-foreground hover:bg-accent transition-colors cursor-pointer text-left"
                  >
                    <Icon icon={Info} size={14} className="text-muted" />
                    <span>{t('header.info')}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      onOpenChangePassword();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-foreground hover:bg-accent transition-colors cursor-pointer text-left"
                  >
                    <Icon icon={KeyRound} size={14} className="text-muted" />
                    <span>{t('header.password')}</span>
                  </button>
                </div>

                <div className="border-t border-border pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleLogout()}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 text-xs text-danger hover:bg-danger/10 transition-colors cursor-pointer text-left"
                  >
                    <Icon icon={LogOut} size={14} />
                    <span>{t('header.logout')}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
};
