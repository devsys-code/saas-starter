import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';

const scriptPath = fileURLToPath(new URL('./generate-env.mjs', import.meta.url));
const tempRoots = [];

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

function runGenerator(envFile, overrides) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'frt-ng-env-'));
  tempRoots.push(root);
  const scriptsDir = path.join(root, 'scripts');
  const outputDir = path.join(root, 'src', 'app', 'cor');
  const copiedScript = path.join(scriptsDir, 'generate-env.mjs');
  const outputPath = path.join(outputDir, 'env.ts');
  const localEnvPath = path.join(root, '.env');

  mkdirSync(scriptsDir, { recursive: true });
  copyFileSync(scriptPath, copiedScript);
  if (envFile !== null) {
    writeFileSync(localEnvPath, envFile);
  }

  const env = { ...process.env };
  for (const key of [
    'NG_APP_API_BASE_URL',
    'NG_APP_API_TRAILING_SLASH',
    'NG_APP_API_TIMEOUT_MS',
    'NG_APP_NAME',
    'NG_APP_DEFAULT_LOCALE',
  ]) {
    delete env[key];
  }

  const result = spawnSync(process.execPath, [copiedScript], {
    cwd: root,
    env: { ...env, ...overrides },
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    throw new Error(result.stderr || `Env generator exited with status ${result.status}`);
  }

  return readFileSync(outputPath, 'utf8');
}

describe('generate-env', () => {
  it('prefers process.env values and uses .env for unset keys', () => {
    const output = runGenerator(
      'NG_APP_API_BASE_URL=http://localhost:8000/api\nNG_APP_API_TIMEOUT_MS=12000\n',
      {
        NG_APP_API_BASE_URL: 'https://api.example.test/api/',
        NG_APP_NAME: 'Render SaaS',
      },
    );

    expect(output).toContain('apiBaseUrl: "https://api.example.test/api"');
    expect(output).toContain('apiTimeoutMs: 12000');
    expect(output).toContain('appName: "Render SaaS"');
  });

  it('generates the API base URL without a local .env file', () => {
    const output = runGenerator(null, {
      NG_APP_API_BASE_URL: 'https://api.example.test/api',
    });

    expect(output).toContain('apiBaseUrl: "https://api.example.test/api"');
  });
});
