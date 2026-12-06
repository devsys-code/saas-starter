import type { RouteObject } from 'react-router';
import { LoginPage } from '../../mod/uth/uth.login.tsx';
import { RegisterTenantPage } from '../../mod/uth/uth.register-tenant.tsx';
import { GuestGuard } from './guard.tsx';

export const baseRoutes: RouteObject[] = [
  {
    element: <GuestGuard />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register-tenant',
        element: <RegisterTenantPage />,
      },
    ],
  },
];
