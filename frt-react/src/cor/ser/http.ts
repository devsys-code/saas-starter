import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const ACCESS_TOKEN_KEY = 'app_access_token';
const REFRESH_TOKEN_KEY = 'app_refresh_token';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface PaginatedResult<T> {
  count: number;
  page: number;
  size: number;
  next: number | null;
  previous: number | null;
  first: number;
  last: number;
  results: T[];
}

export interface BaseFilterParams {
  page?: number;
  size?: number;
  id?: string;
  is_active?: boolean;
  search?: string;
  order_by?: string;
  order_dir?: 'asc' | 'desc';
  created_at?: string;
  created_at_from?: string;
  created_at_to?: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  messages: string[];
  errorCode?: string;
  path?: string;
  timestamp?: string;
}

interface BackendErrorBody {
  statusCode?: number;
  message?: string | string[];
  errorCode?: string;
  path?: string;
  timestamp?: string;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
};

export const setStoredTokens = (tokens: Pick<AuthTokens, 'accessToken' | 'refreshToken'>): void => {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
};

export const clearStoredTokens = (): void => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
};

let onUnauthorizedCallback: (() => void) | null = null;

export const setOnUnauthorized = (handler: (() => void) | null): void => {
  onUnauthorizedCallback = handler;
};

export const normalizeApiError = (error: unknown): ApiError => {
  if (axios.isAxiosError<BackendErrorBody>(error)) {
    const statusCode = error.response?.status ?? error.response?.data?.statusCode ?? 0;
    const rawMessage = error.response?.data?.message;
    const messages = Array.isArray(rawMessage)
      ? rawMessage.filter((item): item is string => typeof item === 'string' && item.length > 0)
      : typeof rawMessage === 'string' && rawMessage.length > 0
        ? [rawMessage]
        : [error.message || 'Error de comunicación con el servidor'];

    return {
      statusCode,
      message: messages.join('. '),
      messages,
      errorCode: error.response?.data?.errorCode,
      path: error.response?.data?.path,
      timestamp: error.response?.data?.timestamp,
    };
  }

  if (error instanceof Error) {
    return {
      statusCode: 0,
      message: error.message,
      messages: [error.message],
    };
  }

  return {
    statusCode: 0,
    message: 'Error inesperado',
    messages: ['Error inesperado'],
  };
};

export const http = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AUTH_BYPASS_PATHS = ['/auth/login', '/auth/refresh', '/auth/logout'];

const isAuthBypassRequest = (url?: string): boolean => {
  if (!url) return false;
  return AUTH_BYPASS_PATHS.some((path) => url.includes(path));
};

let refreshPromise: Promise<string | null> | null = null;

const executeRefresh = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearStoredTokens();
    onUnauthorizedCallback?.();
    return null;
  }

  try {
    const { data } = await axios.post<AuthTokens>(
      `${API_BASE_URL}/auth/refresh`,
      { refresh_token: refreshToken },
      { headers: { 'Content-Type': 'application/json' } },
    );
    setStoredTokens(data);
    return data.accessToken;
  } catch {
    clearStoredTokens();
    onUnauthorizedCallback?.();
    return null;
  }
};

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalConfig = error.config as RetryableRequestConfig | undefined;

    if (
      error.response?.status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !isAuthBypassRequest(originalConfig.url)
    ) {
      originalConfig._retry = true;

      if (!refreshPromise) {
        refreshPromise = executeRefresh().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;
      if (newAccessToken) {
        originalConfig.headers.Authorization = `Bearer ${newAccessToken}`;
        return http(originalConfig);
      }
    }

    return Promise.reject(error);
  },
);
