# Prompt — Implementación Frontend SPA (`frt/`)

## 1. Objetivo y Lectura Previa Obligatoria

Actúa como Ingeniero Frontend Senior especializado en **React 19, TypeScript estricto, Vite 8, Tailwind CSS v4 y arquitectura modular SPA**.

Implementa la aplicación administrativa completa en `frt/` consumiendo la API REST de `bck/` (`http://localhost:3000`, Swagger en `/api`).

Antes de escribir código, lee en este orden:
1. **Reglas del monorepo**: `AGENTS.md` y `frt/AGENTS.md`.
2. **Contratos API**: `doc/api/README.md`, `doc/api/tenant.md`, `doc/api/subscription.md`, `doc/api/payment.md`, `doc/api/user.md`, `doc/api/person.md` y `doc/api/task.md`.
3. **Skills en `.agents/skills/`**:
   - `react-patterns/SKILL.md`
   - `vercel-react-best-practices/SKILL.md`
   - `tailwind-design-system/SKILL.md`
   - `react-doctor/SKILL.md`
   - `react-testing/SKILL.md`

> **Alcance SPA**: `frt/` es una SPA cliente pura. Ignora directivas exclusivas de Next.js o React Server Components (`'use client'`, `next/*`, reglas `server-*`).

---

## 2. Restricciones Técnicas y Estándares de Código

1. **TypeScript Estricto (`frt/tsconfig.app.json`)**:
   - Respeta `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`.
   - `verbatimModuleSyntax: true`: usa `import type` para todos los tipos e interfaces.
   - `erasableSyntaxOnly: true`: **prohibido usar `enum` de TypeScript**; define uniones literales o constantes `as const`.
   - Cero `any` implícitos o explícitos y cero supresiones inseguras.

2. **React 19 + React Compiler**:
   - **Funciones flecha** en todos los componentes, hooks y helpers (`export const Component = ({ ... }: Props) => ...`).
   - **Named exports** en todo el proyecto; solo `src/App.tsx` mantiene `export default`.
   - Sin `forwardRef` (pasa `ref` como prop estándar cuando aplique).
   - Deriva valores durante el render; **prohibido** sincronizar estado derivado con `useEffect`.
   - React Compiler ya está activo en `frt/vite.config.ts` (`@rolldown/plugin-babel` + `reactCompilerPreset()`): evita `useMemo`/`useCallback` manuales salvo para estabilizar referencias en dependencias de efectos.
   - Cancela peticiones en vuelo con `AbortController` / `AbortSignal` en efectos, búsquedas y carga de detalles.

3. **Bundle, Rutas y Cero Código Muerto**:
   - **Prohibidos los archivos barrel (`index.ts`)**: importa siempre desde la ruta directa del archivo `.ts`/`.tsx`.
   - Code-splitting por ruta en `cor/rtr/` usando `lazy` + `Suspense` con `react-router` (v7).
   - **Principio de configuración mínima (`AGENTS.md`)**: no instales librerías extra ni crees componentes, hooks o utilidades que ningún módulo importe (evita penalizaciones de archivos/exports sin uso en `oxlint` y `react-doctor`).

4. **Diseño UI (`Tailwind CSS v4`) y Accesibilidad**:
   - Configura `@tailwindcss/vite` en `frt/vite.config.ts` **preservando** `react()` y `babel({ presets: [reactCompilerPreset()] })`.
   - Configuración CSS-first en `src/index.css` con `@import "tailwindcss";`, `@custom-variant dark (&:where(.dark, .dark *));` y `@theme` con tokens semánticos (`--color-background`, `--color-foreground`, `--color-surface`, `--color-card`, `--color-popover`, `--color-sidebar`, `--color-primary`, `--color-primary-hover`, `--color-secondary`, `--color-muted`, `--color-muted-foreground`, `--color-danger`, `--color-success`, `--color-border`, `--color-input`, `--color-ring`), soporte `.dark` y `prefers-reduced-motion: reduce`.
   - Densidad administrativa compacta y consistente (controles `h-7`/`text-xs`, etiquetas `text-[11px]`).
   - Accesibilidad estricta: `useId()` en cada control (`htmlFor`/`id`, `aria-describedby`, `aria-invalid`, errores con `role="alert"`), `<dialog>` nativo con `aria-labelledby`, e iconos interactivos siempre como `<button type="button">` con `aria-label` (nunca `<span>` o `<div>` clickeables).

---

## 3. Arquitectura y Estructura de `frt/src/`

```text
frt/src/
  cor/
    rtr/
      base.tsx         # Rutas públicas (/login)
      admin.tsx        # Rutas privadas con lazy loading por módulo
      guard.tsx        # AuthGuard y RoleGuard basados en AppPolicy
    ser/
      http.ts          # Instancia única Axios, Bearer token, single-flight refresh y normalizador de errores
      auth.ts          # Cliente /auth/* y persistencia de tokens
  shr/
    cmp/
      frm/             # Controles accesibles: field.tsx, input.tsx, password-input.tsx, textarea.tsx, date-input.tsx, select.tsx, select-filter.tsx, checkbox.tsx, button.tsx, form-actions.tsx
      tbl/             # Motor CRUD declarativo: crud-page.tsx, table.tsx, table-header.tsx, table-thead.tsx, table-tbody.tsx, table-footer.tsx, table-filter-popover.tsx, crud-action-buttons.tsx
      uix/             # Primitivos UI: modal.tsx, alert.tsx, badge.tsx, status-badge.tsx, card.tsx, detail-list.tsx, detail-field.tsx, metadata-box.tsx, icon.tsx, header-actions.tsx, loading.tsx, tooltip.tsx
      lyt/
        adm/           # Layout autenticado: header.tsx, sidebar.tsx, main.tsx, page.tsx
        bse/           # Layout público: page.tsx
    utl/
      hks/             # useCrudTable.ts, useSearchSelect.ts, useDebounce.ts, useClickOutside.ts, useExport.ts
      export.utl.ts    # Exportación CSV nativa vía Blob (sin dependencias externas)
      format.utl.ts    # Formateo de fechas ISO, montos/moneda y UUIDs cortos
  mod/
    uth/               # Contexto de sesión (AuthContext), vista de login y perfil actual
    tnt/
      tnt/             # Tenant:       tnt.type.ts, tnt.service.ts, tnt.form.tsx, tnt.detail.tsx, tnt.list.tsx, tnt.page.tsx
      sub/             # Subscription: sub.type.ts, sub.service.ts, sub.form.tsx, sub.detail.tsx, sub.list.tsx, sub.page.tsx
      pay/             # Payment:      pay.type.ts, pay.service.ts, pay.form.tsx, pay.detail.tsx, pay.list.tsx, pay.page.tsx
    usr/
      usr/             # User:         usr.type.ts, usr.service.ts, usr.form.tsx, usr.detail.tsx, usr.list.tsx, usr.page.tsx
      per/             # Person:       per.type.ts, per.service.ts, per.form.tsx, per.detail.tsx, per.list.tsx, per.page.tsx
    tsk/
      tsk/             # Task:         tsk.type.ts, tsk.service.ts, tsk.form.tsx, tsk.detail.tsx, tsk.list.tsx, tsk.page.tsx
```

### Especificación de Piezas Clave
- **`cor/ser/http.ts`**: `baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000'`. Inyecta `Authorization: Bearer <accessToken>`. Ante `401` en rutas protegidas (excluyendo `/auth/login`, `/auth/refresh`, `/auth/logout`), ejecuta **single-flight refresh lock** (una única promesa compartida hacia `POST /auth/refresh`) para renovar la sesión y reintentar las peticiones en cola sin disparar revocación por reuso de token.
- **`shr/cmp/frm/select-filter.tsx` (`SelectFilter<T>`)**: combobox asíncrono paginado (`role="combobox"`, `role="listbox"`) conectado a `useSearchSelect` con búsqueda debounced, `AbortSignal`, paginación incremental y `fetchById` para hidratar el registro seleccionado al editar.
- **`shr/cmp/frm/button.tsx` (`Button`)**: variantes `primary | secondary | outline | danger | ghost`, tamaños `xs | sm | md` y `type="button"` por defecto.
- **`shr/cmp/uix/modal.tsx` (`FormModal`)**: basado en `<dialog>` nativo (`showModal()` / `close()`), sin mutar `document.body.style`, renderizando `<ErrorAlert />` **dentro** del diálogo para que los errores HTTP nunca queden detrás del backdrop.
- **`shr/cmp/tbl/crud-page.tsx` (`CrudModulePage<TRow, TForm, TCreate, TUpdate>`)**: orquestador declarativo que integra `useCrudTable`, filtros por columna (`TableFilterPopover`), selección múltiple (`Set<string>`), alternancia activos/eliminados (`is_active`), exportación CSV (`size=0`), modales de crear/editar/detalle y permisos por rol (`canWrite`, `canDelete`, `canRestore`).

---

## 4. Reglas Críticas de Integración con el Backend (`bck/`)

1. **Contrato Exacto de Autenticación (`/auth`)**:
   - `POST /auth/login`: recibe `{ email: string; password: string; tenant_id?: string }` (incluir campo opcional `tenant_id` o soporte para desambiguar email multi-tenant) y retorna `200` con `{ accessToken: string; refreshToken: string; expiresIn: number }` (**camelCase**).
   - `POST /auth/refresh`: recibe `{ refresh_token: string }` (**snake_case**) y retorna `200` con un nuevo par `{ accessToken, refreshToken, expiresIn }` (**rotación single-use**: debes guardar ambos tokens nuevos; reusar un `refreshToken` previo devuelve `401`).
   - `POST /auth/logout`: recibe `{ refresh_token: string }` (**snake_case**) y retorna `204 No Content`.
   - `GET /auth/me`: retorna `200` con `SafeUser` (`{ id, tenant_id, email, role, is_active, created_at, updated_at, deleted_at }`).

2. **Normalización de Errores (`AllExceptionsFilter`)**:
   - Formato del backend: `{ statusCode: number; message: string | string[]; errorCode?: string; path: string; timestamp: string }`.
   - Convierte `message` (`string | string[]`) en texto legible o lista de errores dentro de `ErrorAlert`.

3. **Rutas, Ordenamiento y Filtros CRUD**:
   - Endpoints por entidad `<e>`: `GET /<e>`, `GET /<e>/detail/:id?is_active=true|false`, `POST /<e>/create`, `PATCH /<e>/update/:id`, `DELETE /<e>/delete/:id` (`204`), `PATCH /<e>/restore/:id` (`200`).
   - Ordenamiento: `order_by` (solo columnas permitidas en cada `doc/api/<entity>.md`) + `order_dir` (`'asc' | 'desc'`).
   - Filtros tipados:
     - Texto: `<field>_starts`, `<field>_ends`, `<field>_contains` + `search` global.
     - Numérico (`Payment.amount`): `amount_min`, `amount_max`.
     - Fechas (`created_at`, `start_date`, `end_date`, `paid_at`, `due_date`): `<field>` (`YYYY-MM-DD` UTC exacto), `<field>_from`, `<field>_to`.
     - UUIDs / FKs (`id`, `tenant_id`, `user_id`, `subscription_id`): lista separada por comas (`?id=uuid1,uuid2`).
     - Tamaños de página en UI: `[10, 20, 50, 100, 500, 1000]` (`size=0` exclusivo para exportar todos los registros filtrados).

4. **Serialización Estricta de Payloads (`ValidationPipe`: `whitelist` + `forbidNonWhitelisted`)**:
   - Envía **únicamente** propiedades declaradas en el `CreateDto` / `UpdateDto` correspondiente.
   - Envía `null` al vaciar un campo **solo** cuando el contrato lo declara `nullable` (`Subscription.end_date`, `Payment.paid_at`, `Person.phone`, `Task.user_id`, `Task.description`, `Task.due_date`).
   - Para opcionales **no-nullable** (`tenant_id`, `status`, `start_date`, `currency`, `role`), omite la clave (`undefined`) si no tiene valor.
   - En `PATCH /user/update/:id`, omite `password` si el usuario deja el input vacío.
   - En `Payment`, tipa `amount` como `string | number` al leer (Prisma `Decimal`) y envíalo como `number` (`>= 0`) en `create`/`update`.

5. **Matriz de Permisos (`AppPolicy`), Relaciones y Efectos Secundarios**:

   | Módulo | Ruta API | Ver (`GET`) | Crear / Editar | Eliminar / Restaurar | Relaciones (`SelectFilter`) y Reglas UI |
   | :--- | :--- | :--- | :--- | :--- | :--- |
   | `Tenant` | `/tenant` | `tenant` | `tenant` | `tenant` | Ocultar en sidebar y bloquear con `RoleGuard` para roles != `tenant`. |
   | `Subscription` | `/subscription` | `tenant` | `tenant` | `tenant` | FK `tenant_id` -> `/tenant`. `status` `'green' \| 'red'` activa/desactiva el `Tenant`. |
   | `Payment` | `/payment` | `tenant` | `tenant` | `tenant` | FK `subscription_id` -> `/subscription`. `status` `'green' \| 'red'` sincroniza `Subscription` y `Tenant`. |
   | `User` | `/user` | Todos | `tenant`, `admin` | `tenant`, `admin` | Campo `tenant_id` (-> `/tenant`) visible y requerido en `create` **solo** si `authUser.role === 'tenant'`. |
   | `Person` | `/person` | Todos | `tenant`, `admin`, `member` | `tenant`, `admin` | FK `user_id` -> `/user` (relación `1:1`; manejar `409 Conflict`). |
   | `Task` | `/task` | Todos | `tenant`, `admin`, `member` | `tenant`, `admin` | FK opcional `user_id` -> `/user`. Campo `tenant_id` (-> `/tenant`) visible y requerido en `create` **solo** si `authUser.role === 'tenant'`. |

---

## 5. Secuencia de Implementación y Verificación

Ejecuta de forma incremental dentro de `frt/`:

1. **Dependencias y configuración base**:
   - Instala dependencias de producción faltantes: `tailwindcss`, `@tailwindcss/vite`, `react-router`, `lucide-react`.
   - Instala dependencias de testing: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `msw`.
   - Configura `vite.config.ts`, `src/index.css` (`@theme`), `cor/ser/http.ts` y `cor/ser/auth.ts`.
2. **Sistema compartido (`shr/`)**: construye `utl/*`, `cmp/uix/*`, `cmp/frm/*`, `cmp/tbl/*` y `cmp/lyt/*`.
3. **Autenticación y enrutamiento (`mod/uth/`, `cor/rtr/`)**: implementa `AuthContext`, login, guards por rol y layout administrativo con navegación filtrada según `authUser.role`.
4. **Módulos de negocio (`mod/tnt/*`, `mod/usr/*`, `mod/tsk/*`)**: implementa las 6 entidades respetando cada contrato en `doc/api/*.md`.
5. **Testing (`Vitest + RTL + MSW`)**: cubre login + refresh en `401`, controles de formulario/modal accesibles, `CrudModulePage` (filtros, creación, errores `400`/`409`) y restricciones de rol (`AppPolicy`). Añade script `"test": "vitest run"` en `frt/package.json`.
6. **Puerta de Calidad Obligatoria (ejecutar en `frt/` hasta lograr 0 errores y 0 regresiones)**:
   - `npm run build` (`tsc -b && vite build`)
   - `npm run lint` (`oxlint`)
   - `npm run test` (`vitest run`)
   - `npx react-doctor@latest --verbose`
