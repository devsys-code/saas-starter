import { writeFileSync } from 'node:fs';

const apiUrl = process.env['API_URL']?.trim() || 'https://saas-starter-django-zykt.onrender.com';
const body = `export const environment = {\n  apiUrl: '${apiUrl.replaceAll("'", '')}',\n};\n`;
writeFileSync(new URL('../src/environments/environment.production.ts', import.meta.url), body);
