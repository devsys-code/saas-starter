import { HttpBackend, HttpClient, HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, map, type Observable, of, shareReplay, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { AuthTokens } from './models';
import { AuthService } from './auth.service';

const BYPASS = ['/auth/login', '/auth/refresh', '/auth/logout'];
let refreshInFlight: Observable<string | null> | null = null;

const isBypass = (url: string): boolean => BYPASS.some((path) => url.includes(path));

const isOurApi = (url: string): boolean => url.startsWith(environment.apiUrl);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const backend = inject(HttpBackend);
  const token = auth.accessToken();
  const authed =
    isOurApi(req.url) && token && !isBypass(req.url)
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authed).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse) || error.status !== 401 || !isOurApi(req.url) || isBypass(req.url)) {
        return throwError(() => error);
      }
      if (!refreshInFlight) {
        const refreshToken = localStorage.getItem('app_refresh_token');
        const raw = new HttpClient(backend);
        const refreshed: Observable<string | null> = refreshToken
          ? raw.post<AuthTokens>(`${environment.apiUrl}/auth/refresh`, { refresh_token: refreshToken }).pipe(
              map((tokens) => {
                auth.setTokens(tokens);
                return tokens.accessToken;
              }),
            )
          : of(null);
        refreshInFlight = refreshed.pipe(
          catchError(() => {
            auth.clear();
            return of(null);
          }),
          finalize(() => {
            refreshInFlight = null;
          }),
          shareReplay(1),
        );
      }
      return refreshInFlight.pipe(
        switchMap((nextToken) => {
          if (!nextToken) return throwError(() => error);
          return next(req.clone({ setHeaders: { Authorization: `Bearer ${nextToken}` } }));
        }),
      );
    }),
  );
};
