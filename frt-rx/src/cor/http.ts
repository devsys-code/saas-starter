import axios, { AxiosError } from 'axios';
import { clearSession, getSession, getTenantOverride } from './auth.ts';
import { ENV } from './env.ts';
import { queryClient } from './query.ts';

export interface NormalizedApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string[]>;
  raw: unknown;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;
  readonly raw: unknown;

  constructor(normalized: NormalizedApiError) {
    super(normalized.message);
    this.name = 'ApiRequestError';
    this.status = normalized.status;
    this.fieldErrors = normalized.fieldErrors;
    this.raw = normalized.raw;
  }
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (error instanceof ApiRequestError) {
    return {
      status: error.status,
      message: error.message,
      fieldErrors: error.fieldErrors,
      raw: error.raw,
    };
  }

  if (error instanceof AxiosError) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return { status: 408, message: 'Request timeout', fieldErrors: {}, raw: error };
    }
    const status = error.response?.status ?? 0;
    const data = error.response?.data as Record<string, unknown> | undefined;
    const fieldErrors: Record<string, string[]> = {};
    let message = error.message || 'Network error';

    if (data && typeof data === 'object') {
      if (typeof data.message === 'string') {
        message = data.message;
      } else if (Array.isArray(data.message)) {
        message = data.message.map(String).join(' · ');
      } else if (typeof data.detail === 'string') {
        message = data.detail;
      } else if (Array.isArray(data.detail)) {
        const msgs = data.detail.map((item) => {
          if (item && typeof item === 'object' && 'msg' in item) {
            const loc = Array.isArray((item as { loc?: unknown[] }).loc)
              ? (item as { loc: unknown[] }).loc.slice(-1)[0]
              : undefined;
            const msg = String((item as { msg: unknown }).msg);
            if (typeof loc === 'string') {
              fieldErrors[loc] = [...(fieldErrors[loc] ?? []), msg];
            }
            return loc ? `${String(loc)}: ${msg}` : msg;
          }
          return String(item);
        });
        message = msgs.join(' · ');
      } else {
        const collected: string[] = [];
        for (const [key, val] of Object.entries(data)) {
          if (Array.isArray(val)) {
            const list = val.map(String);
            fieldErrors[key] = list;
            collected.push(`${key}: ${list.join(', ')}`);
          } else if (typeof val === 'string') {
            fieldErrors[key] = [val];
            collected.push(`${key}: ${val}`);
          }
        }
        if (collected.length > 0) {
          message = collected.join(' · ');
        }
      }
    }

    return { status, message, fieldErrors, raw: data ?? error };
  }

  return {
    status: 0,
    message: error instanceof Error ? error.message : 'Unexpected error',
    fieldErrors: {},
    raw: error,
  };
}

export const httpClient = axios.create({
  baseURL: ENV.apiBaseUrl,
  timeout: ENV.apiTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const session = getSession();
  if (session?.access_token) {
    config.headers.Authorization = `Bearer ${session.access_token}`;
  }
  const override = getTenantOverride();
  if (override) {
    config.headers['X-Tenant-ID'] = override;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401 && getSession()) {
      clearSession();
      queryClient.clear();
    }
    return Promise.reject(new ApiRequestError(normalized));
  },
);

export interface BaseEntity {
  id?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
}

export interface BaseListParams {
  page?: number;
  size?: number;
  ordering?: string;
  search?: string;
  id?: string;
  is_active?: boolean | '';
  [key: string]: string | number | boolean | undefined;
}

export interface PaginatedResponse<T> {
  count: number;
  page: number;
  size: number;
  next: number | null;
  previous: number | null;
  first: number | null;
  last: number | null;
  results: T[];
}

export function cleanQueryParams(params: Record<string, unknown>): Record<string, string | number | boolean> {
  const cleaned: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      cleaned[key] = value;
    }
  }
  return cleaned;
}
