# Web React

Cliente de referencia. Misma interfaz que Angular y el mismo contrato contra NestJS o Django.

## Para qué existe

SPA de administración: login, listados con búsqueda, paginación, alta, edición, detalle, baja lógica y restauración. Los botones ocultos son solo presentación; si el rol no alcanza, la API responde 401 o 403.

## Stack

| Pieza | Versión |
| :--- | :--- |
| React | 19 |
| Vite | 8 |
| Tailwind CSS | 4 (tokens `bg-surface`, `text-danger`, `.dark`) |
| Axios | cliente HTTP |
| Vitest + Testing Library | pruebas |
| react-router | 8 |

## Estructura

```text
src/cor/        i18n es/en, rutas, http, políticas de UI
src/mod/uth/    login, perfil, register-tenant
src/mod/tnt/    tenants, suscripciones, pagos
src/mod/usr/    usuarios y personas
src/mod/tsk/    tareas
src/shr/        tabla CRUD, layout, formularios
```

## Auth en el cliente

Los tokens viven en `localStorage` (`app_access_token`, `app_refresh_token`), que es el contrato compartido con Angular. El interceptor adjunta `Authorization` solo a `VITE_API_URL`. Hay un único refresh en vuelo y no se refresca `/auth/login`, `/auth/refresh` ni `/auth/logout`.

Hasta que el usuario pulsa un encabezado, el listado **no** manda `order_by` ni `order_dir` y no muestra flecha de orden. El backend ordena por `created_at` descendente.

`/register-tenant` sigue intentando `POST /tenant/create` sin sesión. Ese alta está pendiente de decisión; no se reemplazó por otro flujo.

## Diagrama de componentes y rutas

```mermaid
flowchart TD
  App --> Login["/login"]
  App --> Reg["/register-tenant"]
  App --> Shell[Layout admin]
  Shell --> Tenants["/tenants"]
  Shell --> Subs["/subscriptions"]
  Shell --> Pays["/payments"]
  Shell --> Users["/users"]
  Shell --> People["/people"]
  Shell --> Tasks["/tasks"]
  Shell --> Profile["/profile"]
  Tenants --> Crud[CrudModulePage]
  Tasks --> Crud
  Crud --> Table[useCrudTable]
```

Tenants, suscripciones y pagos solo se enlazan si el rol es `tenant`.

## Flujo de autenticación

```mermaid
sequenceDiagram
  participant U as Usuario
  participant SPA as React
  participant API as Backend
  U->>SPA: email y contraseña
  SPA->>API: POST /auth/login
  API-->>SPA: accessToken refreshToken expiresIn
  SPA->>API: GET /auth/me
  API-->>SPA: usuario y rol
  Note over SPA: guarda tokens y entra a /tenants o /tasks
  SPA->>API: GET /task sin order_by
  API-->>SPA: página más reciente primero
```

## Variables

`.env.example`:

```bash
VITE_API_URL=http://localhost:3000
```

Para hablar con Django, usar `http://localhost:8000`. En Render la variable es `sync: false` y debe ser la URL pública del API elegido, sin barra final.

## Local

```bash
npm ci
npm run dev
```

## Tests

```bash
npm test
npm run lint
npm run build
```

Incluye el caso en el que la tabla no envía orden hasta el click.

## Render

Servicio estático `saas-starter-web`, `rootDir: frt-react`, `staticPublishPath: dist`, rewrite `/*` → `/index.html`.

Demo: https://saas-starter-web-zykt.onrender.com
