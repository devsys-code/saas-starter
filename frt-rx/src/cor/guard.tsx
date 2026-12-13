import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthSession } from './auth.ts';

export function AuthGuard({ children }: { children: ReactNode }) {
  const session = useAuthSession();
  if (!session?.access_token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function GuestGuard({ children }: { children: ReactNode }) {
  const session = useAuthSession();
  if (session?.access_token) {
    return <Navigate to="/task" replace />;
  }
  return <>{children}</>;
}
