import { Navigate, Outlet } from 'react-router';
import { useI18n } from '../i18n/i18n.context.tsx';
import { hasAllowedRole, type UserRole } from '../ser/auth.ts';
import { useAuth } from '../../mod/uth/uth.context.tsx';
import { ErrorAlert } from '../../shr/cmp/uix/alert.tsx';
import { PageLoading } from '../../shr/cmp/uix/loading.tsx';

export const AuthGuard = () => {
  const { user, isLoading } = useAuth();
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <PageLoading message={t('auth.verifyingSession')} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export const GuestGuard = () => {
  const { user, isLoading } = useAuth();
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <PageLoading message={t('auth.verifyingSession')} />
      </div>
    );
  }

  if (user) {
    return <Navigate to={user.role === 'tenant' ? '/tenants' : '/tasks'} replace />;
  }

  return <Outlet />;
};

export const RoleGuard = ({ allowedRoles }: { allowedRoles: readonly UserRole[] }) => {
  const { user } = useAuth();
  const { t } = useI18n();

  if (!user || !hasAllowedRole(user.role, allowedRoles)) {
    return (
      <div className="mx-auto max-w-lg py-8">
        <ErrorAlert error={t('auth.forbidden')} />
      </div>
    );
  }

  return <Outlet />;
};
