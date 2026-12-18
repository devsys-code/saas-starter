export interface AppEnv {
  apiBaseUrl: string;
  apiTrailingSlash: boolean;
  apiTimeoutMs: number;
  appName: string;
  defaultLocale: 'es' | 'en';
}

function parseBoolean(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.toLowerCase() === 'true';
}

function parseNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const rawLocale = import.meta.env.VITE_DEFAULT_LOCALE;

export const ENV: AppEnv = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, ''),
  apiTrailingSlash: parseBoolean(import.meta.env.VITE_API_TRAILING_SLASH, false),
  apiTimeoutMs: parseNumber(import.meta.env.VITE_API_TIMEOUT_MS, 15000),
  appName: import.meta.env.VITE_APP_NAME || 'SaaS Starter',
  defaultLocale: rawLocale === 'en' ? 'en' : 'es',
};

export function buildApiPath(path: string): string {
  const clean = `/${path.replace(/^\/+|\/+$/g, '')}`;
  return ENV.apiTrailingSlash ? `${clean}/` : clean;
}
