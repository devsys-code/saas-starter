import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { hasAllowedRole, type UserRole } from '../ser/models';
import { AuthService } from '../ser/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.whenReady().pipe(map((user) => (user ? true : router.createUrlTree(['/login']))));
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.whenReady().pipe(
    map((user) => {
      if (!user) return true;
      return router.createUrlTree([user.role === 'tenant' ? '/tenants' : '/tasks']);
    }),
  );
};

export const roleGuard = (allowed: readonly UserRole[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const user = auth.user();
    return hasAllowedRole(user?.role, allowed) ? true : router.createUrlTree(['/tasks']);
  };
};
