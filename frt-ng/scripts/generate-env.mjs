import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const envPath = path.join(root, '.env');
const outPath = path.join(root, 'src', 'app', 'cor', 'env.ts');

const defaults = {
  NG_APP_API_BASE_URL: '',
  NG_APP_API_TRAILING_SLASH: 'false',
  NG_APP_API_TIMEOUT_MS: '15000',
  NG_APP_NAME: 'SaaS Starter',
  NG_APP_DEFAULT_LOCALE: 'es',
};

const parsed = { ...defaults };

for (const key of Object.keys(parsed)) {
  if (process.env[key] !== undefined) {
    parsed[key] = process.env[key];
  }
}

if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (key in parsed && process.env[key] === undefined) {
      parsed[key] = val;
    }
  }
}

const content = `// Archivo generado automáticamente desde variables de entorno o .env local
export interface AppEnv {
  apiBaseUrl: string;
  apiTrailingSlash: boolean;
  apiTimeoutMs: number;
  appName: string;
  defaultLocale: 'es' | 'en';
}

export const ENV: AppEnv = {
  apiBaseUrl: ${JSON.stringify(parsed.NG_APP_API_BASE_URL.replace(/\/+$/, ''))},
  apiTrailingSlash: ${parsed.NG_APP_API_TRAILING_SLASH.toLowerCase() === 'true'},
  apiTimeoutMs: ${Number(parsed.NG_APP_API_TIMEOUT_MS) || 15000},
  appName: ${JSON.stringify(parsed.NG_APP_NAME || 'SaaS Starter')},
  defaultLocale: ${JSON.stringify(parsed.NG_APP_DEFAULT_LOCALE === 'en' ? 'en' : 'es')},
};

export function buildApiPath(apiPath: string): string {
  const clean = \`/\${apiPath.replace(/^\\/+|\\/+$/g, '')}\`;
  return ENV.apiTrailingSlash ? \`\${clean}/\` : clean;
}
`;

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, content, 'utf8');
