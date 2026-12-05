import { Building2, LogIn } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import { useI18n } from '../../../../cor/i18n/i18n.context.tsx';
import { FullscreenToggle, LanguageToggle, ThemeToggle } from '../../uix/header-actions.tsx';
import { IconButton } from '../../uix/icon.tsx';

export const BaseHeader = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { t } = useI18n();

  const isLogin = pathname === '/login';
  const isRegister = pathname === '/register-tenant';

  return (
    <header className="h-10 px-2.5 flex items-center justify-end shrink-0">
      <div className="flex items-center gap-3">
        {!isRegister ? (
          <IconButton
            icon={Building2}
            label={t('header.registerTenant')}
            size={15}
            onClick={() => void navigate('/register-tenant')}
          />
        ) : null}
        {!isLogin ? (
          <IconButton
            icon={LogIn}
            label={t('header.login')}
            size={15}
            onClick={() => void navigate('/login')}
          />
        ) : null}
        <LanguageToggle />
        <FullscreenToggle />
        <ThemeToggle />
      </div>
    </header>
  );
};
