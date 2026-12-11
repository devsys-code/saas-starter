import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

export interface RouteGuardProps {
  allowed?: boolean;
  redirectTo?: string;
  children: ReactNode;
}

export function RouteGuard({ allowed = true, redirectTo = '/', children }: RouteGuardProps) {
  if (!allowed) {
    return <Navigate to={redirectTo} replace />;
  }
  return <>{children}</>;
}
