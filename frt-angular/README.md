# Web Angular

El mismo producto que React, en Angular 22. Sirve contra NestJS o contra Django cambiando solo la URL compilada.

## Para qué existe

Misma navegación, mismos textos es/en, modo oscuro con la clase `.dark` y los mismos tokens de Tailwind. El estado de los listados es local y derivado: la página vuelve a 1 cuando cambia un filtro, y el orden no se envía hasta pulsar una columna.

## Stack

| Pieza | Versión |
| :--- | :--- |
| Angular | 22.3, standalone y zoneless |
| Signal Forms | `form()`, `[formField]`, `required`, `maxLength`, `submit()` |
| Tailwind CSS | 4.1 |
| Vitest | 5, vía `ng test` |
| CDK | trampa de foco en el diálogo |

No hay `NgModule`, `zone.js` ni `CommonModule`. Los componentes usan `inject()`, `input()`, `signal` y `computed`.

## Estructura

```text
src/environments/environment.ts     URL del API (se sustituye en producción)
src/app/cor/                        i18n tipado, guards, interceptor
src/app/shr/api/crud-api.ts         cliente de las seis rutas
src/app/shr/tbl/crud-table.ts       createCrudTable
src/app/shr/cmp/                    shell y app-crud-module-page
src/app/mod/<grp>/<xxx>/            type, service, list, form, detail, page
```

`en` está tipado como `Record<TranslationKey, string>`: si falta una clave, el build falla.

## Auth

Igual que React: tokens en `localStorage`, un refresh compartido, sin refresh sobre login/refresh/logout, y el bearer solo si la URL empieza por `environment.apiUrl`. Los guards funcionales esperan a `/auth/me` antes de dejar pasar. Ocultar el botón de alta no autoriza la operación.

`/register-tenant` conserva la llamada a `POST /tenant/create` sin token. El comportamiento queda pendiente, igual que en React.

La CSP del `index.html` es estricta (`script-src 'self'`, `style-src 'self'`). El build de producción deja `optimization.styles.inlineCritical` en false para no inyectar CSS crítico inline. Los estilos van en `styles.css`.

## Diagrama de componentes y rutas

```mermaid
flowchart TD
  Root[app-root] --> Login[app-login]
  Root --> Reg[app-register-tenant]
  Root --> Shell[app-shell]
  Shell --> Pages[Páginas de entidad]
  Pages --> Crud[app-crud-module-page]
  Crud --> Form[formulario Signal Forms]
  Crud --> Detail[detalle]
  Pages --> Table[createCrudTable + httpResource]
```

## Flujo de autenticación

```mermaid
sequenceDiagram
  participant U as Usuario
  participant NG as Angular
  participant API as Backend
  U->>NG: submit del Signal Form
  NG->>API: POST /auth/login
  API-->>NG: tokens
  NG->>API: GET /auth/me
  API-->>NG: rol
  NG->>NG: navega a /tenants o /tasks
  NG->>API: GET del listado sin order_by
```

## Variables

No hay env en runtime. `src/environments/environment.ts` vale para `ng serve` (`http://localhost:8000`). El build de producción sustituye ese archivo por `environment.production.ts`.

En Render, `API_URL` (sync: false) se escribe en ese archivo con `node scripts/write-env.mjs` antes de `npm run build`. Si no está definida, el placeholder es `https://saas-starter-django.onrender.com` y hay que corregirlo tras conocer la URL real.

`.env.example` documenta `API_URL`. No se commitea un `.env`.

## Local

```bash
npm ci
npm start
```

Para NestJS, cambia `apiUrl` en `environment.ts` a `http://localhost:3000`.

## Tests

```bash
npm test
npm run lint
npm run build
```

Cubren el interceptor, el login (axe, sin la regla de contraste que jsdom no pinta), la ausencia de `order_by` inicial y que un `viewer` no ve el botón de alta.

## Render

Sitio estático `saas-starter-angular`, publish `dist/frt-angular/browser`, rewrite `/*` → `/index.html`. Hay que añadir su URL al `CORS_ORIGIN` del backend.

Demo: _pendiente de desplegar_.
