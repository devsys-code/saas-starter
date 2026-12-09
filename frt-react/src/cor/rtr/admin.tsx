import { lazy, Suspense, type ReactNode } from 'react';
import { Navigate, type RouteObject } from 'react-router';
import { APP_POLICY } from '../ser/auth.ts';
import { useAuth } from '../../mod/uth/uth.context.tsx';
import { ProfilePage } from '../../mod/uth/uth.profile.tsx';
import { AdminPageLayout } from '../../shr/cmp/lyt/adm/page.tsx';
import { PageLoading } from '../../shr/cmp/uix/loading.tsx';
import { AuthGuard, RoleGuard } from './guard.tsx';

const TenantPage = lazy(() =>
  import('../../mod/tnt/tnt/tnt.page.tsx').then((m) => ({ default: m.TenantPage })),
);
const SubscriptionPage = lazy(() =>
  import('../../mod/tnt/sub/sub.page.tsx').then((m) => ({ default: m.SubscriptionPage })),
);
const PaymentPage = lazy(() =>
  import('../../mod/tnt/pay/pay.page.tsx').then((m) => ({ default: m.PaymentPage })),
);
const UserPage = lazy(() =>
  import('../../mod/usr/usr/usr.page.tsx').then((m) => ({ default: m.UserPage })),
);
const PersonPage = lazy(() =>
  import('../../mod/usr/per/per.page.tsx').then((m) => ({ default: m.PersonPage })),
);
const TaskPage = lazy(() =>
  import('../../mod/tsk/tsk/tsk.page.tsx').then((m) => ({ default: m.TaskPage })),
);
const CurrencyPage = lazy(() =>
  import('../../mod/fin/cur/cur.page.tsx').then((m) => ({ default: m.CurrencyPage })),
);
const ExchangeRatePage = lazy(() =>
  import('../../mod/fin/fxr/fxr.page.tsx').then((m) => ({ default: m.ExchangeRatePage })),
);

const withSuspense = (node: ReactNode) => (
  <Suspense fallback={<PageLoading />}>{node}</Suspense>
);

const RoleHomeRedirect = () => {
  const { user } = useAuth();
  return <Navigate to={user?.role === 'tenant' ? '/tenants' : '/tasks'} replace />;
};

export const adminRoutes: RouteObject[] = [
  {
    element: <AuthGuard />,
    children: [
      {
        element: <AdminPageLayout />,
        children: [
          {
            path: '/',
            element: <RoleHomeRedirect />,
          },
          {
            element: <RoleGuard allowedRoles={APP_POLICY.tenantOnly} />,
            children: [
              { path: '/tenants', element: withSuspense(<TenantPage />) },
              { path: '/subscriptions', element: withSuspense(<SubscriptionPage />) },
              { path: '/payments', element: withSuspense(<PaymentPage />) },
            ],
          },
          { path: '/users', element: withSuspense(<UserPage />) },
          { path: '/people', element: withSuspense(<PersonPage />) },
          { path: '/tasks', element: withSuspense(<TaskPage />) },
          { path: '/currencies', element: withSuspense(<CurrencyPage />) },
          { path: '/exchange-rates', element: withSuspense(<ExchangeRatePage />) },
          { path: '/profile', element: <ProfilePage /> },
          { path: '*', element: <RoleHomeRedirect /> },
        ],
      },
    ],
  },
];
