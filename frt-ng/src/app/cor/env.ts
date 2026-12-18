// Archivo generado automáticamente desde variables de entorno o .env local
export interface AppEnv {
  apiBaseUrl: string;
  apiTrailingSlash: boolean;
  apiTimeoutMs: number;
  appName: string;
  defaultLocale: 'es' | 'en';
}

export const ENV: AppEnv = {
  apiBaseUrl: "http://localhost:8000/api",
  apiTrailingSlash: true,
  apiTimeoutMs: 15000,
  appName: "TEST002",
  defaultLocale: "es",
};

export function buildApiPath(apiPath: string): string {
  const clean = `/${apiPath.replace(/^\/+|\/+$/g, '')}`;
  return ENV.apiTrailingSlash ? `${clean}/` : clean;
}
