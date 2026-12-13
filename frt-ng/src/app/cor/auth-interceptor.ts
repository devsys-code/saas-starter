import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { QueryClient } from '@tanstack/angular-query-experimental';
import { catchError, throwError } from 'rxjs';
import { AuthStore } from './auth';
import { ApiRequestError } from './http-types';

function getErrorStatus(err: unknown): number | undefined {
  if (err instanceof HttpErrorResponse || err instanceof ApiRequestError) {
    return err.status;
  }
  return undefined;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const queryClient = inject(QueryClient);
  const router = inject(Router);
  const session = auth.session();
  const override = auth.getTenantOverride();

  let nextReq = req;
  if (session?.access_token || override) {
    const setHeaders: Record<string, string> = {};
    if (session?.access_token) {
      setHeaders['Authorization'] = `Bearer ${session.access_token}`;
    }
    if (override) {
      setHeaders['X-Tenant-ID'] = override;
    }
    nextReq = req.clone({ setHeaders });
  }

  return next(nextReq).pipe(
    catchError((err: unknown) => {
      if (getErrorStatus(err) === 401 && auth.isAuthenticated()) {
        auth.clearSession();
        queryClient.clear();
        void router.navigateByUrl('/login', { replaceUrl: true });
      }
      return throwError(() => err);
    }),
  );
};
