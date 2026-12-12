import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError, timeout, TimeoutError } from 'rxjs';
import { ENV } from './env';
import { ApiRequestError } from './http-types';

function extractErrorMessage(err: HttpErrorResponse): string {
  if (err.status === 0) return 'Network Error';
  const data = err.error;
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>;
    if (typeof record['message'] === 'string') return record['message'];
    if (Array.isArray(record['message'])) return record['message'].map(String).join(' · ');
    if (typeof record['detail'] === 'string') return record['detail'];
    if (Array.isArray(record['detail'])) {
      return record['detail']
        .map((item) => {
          if (item && typeof item === 'object' && 'msg' in item) {
            const loc = Array.isArray((item as { loc?: unknown[] }).loc)
              ? (item as { loc: unknown[] }).loc.slice(-1)[0]
              : undefined;
            const msg = String((item as { msg: unknown }).msg);
            return loc ? `${String(loc)}: ${msg}` : msg;
          }
          return String(item);
        })
        .join(' · ');
    }
    const entries = Object.entries(record)
      .filter(([, v]) => Array.isArray(v) || typeof v === 'string')
      .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`);
    if (entries.length > 0) return entries.join(' · ');
  }
  return err.message || 'Network error';
}

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    timeout(ENV.apiTimeoutMs),
    catchError((error: unknown) => {
      if (error instanceof TimeoutError) {
        return throwError(() => new ApiRequestError(408, 'Request timeout'));
      }
      if (error instanceof HttpErrorResponse) {
        return throwError(() => new ApiRequestError(error.status, extractErrorMessage(error)));
      }
      return throwError(() => error);
    }),
  );
