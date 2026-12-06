import { HttpErrorResponse } from '@angular/common/http';
import type { ApiError } from './models';

export const normalizeApiError = (error: unknown): ApiError => {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as { message?: string | string[]; statusCode?: number } | null;
    const raw = body?.message;
    const messages = Array.isArray(raw)
      ? raw.filter((item): item is string => typeof item === 'string' && item.length > 0)
      : typeof raw === 'string' && raw.length > 0
        ? [raw]
        : [error.message || 'Error'];
    return {
      statusCode: error.status || body?.statusCode || 0,
      message: messages.join('. '),
      messages,
    };
  }
  if (error instanceof Error) {
    return { statusCode: 0, message: error.message, messages: [error.message] };
  }
  return { statusCode: 0, message: 'Error', messages: ['Error'] };
};
