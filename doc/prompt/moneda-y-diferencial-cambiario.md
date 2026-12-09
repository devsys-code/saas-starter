# Prompt — Implementación de Módulo Multi-Moneda, Diferencial Cambiario y Valorización de Tareas (`TEST001`)

> Diseñado bajo patrones de **prompt engineering** (rol explícito, razonamiento por fases con *pre-flight check*, restricciones estrictas por stack, ejemplos *few-shot* y compuertas de verificación) y alineado con las skills `django-crud`, `nestjs-crud`, `react-crud`, `angular-crud` y `doc/modelo-er.md`.

---

## 1. Rol, Contexto y Objetivo

Actúa como **Arquitecto Full-Stack Senior** especializado en el monorepo SaaS multi-tenant `TEST001`:

| Capa | Carpeta | Stack y Convención |
| :--- | :--- | :--- |
| **Contratos API** | `doc/api/` | Fuente única de verdad (`<entity>.md` + `README.md`) |
| **Backend NestJS** | `bck-nestjs/` | NestJS 12 + Fastify + Prisma 7 + Swagger (`src/mod/<grp>/<3-letter>/`) |
| **Backend Django** | `bck-django/` | Django 6.1 + DRF + drf-spectacular (`apps/<grp>/<3-letter>/`) |
| **Frontend React** | `frt-react/` | React 19 + Vite 8 + TypeScript + Tailwind v4 + Axios (`src/mod/<domain>/<entity>/`) |
| **Frontend Angular** | `frt-angular/` | Angular 22 (zoneless, Signals, Signal Forms) + Tailwind v4 (`src/app/mod/<domain>/<entity>/`) |

**Objetivo**: Implementar y sincronizar de punta a punta el soporte **multi-país / multi-moneda**, **tasas de cambio históricas (diferencial cambiario)** y **valorización de `task`** en contratos, ambos backends y ambos frontends, manteniendo el código mínimo, modular y sin duplicación.

---

## 2. Fase 0 — Lectura Previa e Inspección Obligatoria (Chain-of-Thought)

Antes de generar o editar código, ejecuta este chequeo en orden y **no asumas** qué falta sin verificarlo en el repositorio:

1. **Reglas y diseño**:
   - Lee `AGENTS.md`, `bck-nestjs/AGENTS.md`, `frt-react/AGENTS.md`, `bck-django/README.md` y `frt-angular/README.md`.
   - Lee `doc/modelo-er.md` y `doc/api/README.md`.
2. **Skills obligatorias** (`.agents/skills/`):
   - Backends: `django-crud` (y `django-data`, `django-testing`), `nestjs-crud` (y `nestjs-feature`, `nestjs-data`).
   - Frontends: `react-crud` (y `react-patterns`, `react-doctor`), `angular-crud` (y `angular-patterns`, `angular-testing`).
3. **Auditoría de estado actual** (qué ya existe vs. qué falta):
   - Verifica `doc/api/` (`currency.md`, `exchange-rate.md`, `tenant.md`, `subscription.md`, `payment.md`, `task.md`).
   - Verifica `bck-django/apps/fin/` (`cur`, `fxr`), `bck-nestjs/src/mod/`, `frt-react/src/mod/` y `frt-angular/src/app/mod/`.
   - **Regla de idempotencia**: si un contrato o módulo ya existe (p. ej. `doc/api/currency.md`, `doc/api/exchange-rate.md` o `bck-django/apps/fin/`), audítalo contra este prompt y actualiza solo las brechas sin duplicar archivos ni reescribir migraciones ya aplicadas.

---

## 3. Reglas Inquebrantables de Dominio y Contrato

1. **Paridad total de API (`bck-nestjs/` ≡ `bck-django/`)**:
   - Mismas rutas en orden exacto: `GET /<entity>`, `GET /<entity>/detail/:id`, `POST /<entity>/create` (`201`), `PATCH /<entity>/update/:id` (sin `PUT`), `DELETE /<entity>/delete/:id` (`204`, soft-delete), `PATCH /<entity>/restore/:id`.
   - Mismos query params (`BaseFilter` / `BaseFilterSet`: `page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at*`, `_starts`, `_ends`, `_contains`, `_min`, `_max`, `_from`, `_to`), mismos códigos HTTP (`400`, `401`, `403`, `404`, `409`) y misma forma de error `{ statusCode, message, errorCode?, path, timestamp }`.
   - **Validación estricta**: propiedades desconocidas → `400`; campos opcionales no `nullable` rechazan `null` → `400`; desde frontends, convertir `""` en `null` (u omitir) para campos opcionales nullable.
2. **Convención de módulos**:
   - Grupo/dominio financiero: `fin` con códigos de 3 letras **`cur`** (`Currency`, ruta `/currency`) y **`fxr`** (`ExchangeRate`, ruta `/exchange-rate`).
   - Tablas en singular (`currency`, `exchange_rate`) con los 5 campos base (`id` UUID, `is_active`, `created_at`, `updated_at`, `deleted_at`).
3. **Aislamiento y Políticas (`AppPolicy`)**:
   - `currency` y `exchange_rate` son **catálogos globales** (sin `tenant_id`):
     - `list`, `detail` (y `GET /exchange-rate/latest`): `read` (`tenant`, `admin`, `member`, `viewer`).
     - `create`, `update`, `delete`, `restore`: `tenantOnly` (`tenant`).
   - `tenant`, `subscription`, `payment`, `user`, `person`, `task` mantienen aislamiento estricto por `tenant_id` y sus políticas vigentes.
4. **Suscripciones / Stripe vs. Operación Local**:
   - `subscription.currency_id` y `payment.currency_id` **solo** aceptan monedas con `allows_subscription = true` (p. ej. `USD`, `EUR`, `COP`; **nunca `VES`**). Si `allows_subscription = false` → `400 Bad Request`.
   - `tenant.currency_id` y `task.price` sí operan con cualquier moneda activa del catálogo (`USD`, `EUR`, `VES`, etc.).
5. **Tasa vigente y días no hábiles (Venezuela / BCV)**:
   - No se requieren registros diarios en fines de semana ni feriados.
   - Para resolver la tasa en una fecha `D`: buscar `from_currency_id`, `to_currency_id`, `is_active = true`, `effective_at <= D` ordenado por `effective_at DESC` (`LIMIT 1`). Si `from_currency_id === to_currency_id`, la tasa efectiva es `1`.
6. **Integridad histórica en `payment`**:
   - Todo pago congela `exchange_rate` y `base_amount` al registrarse; cambios posteriores en `exchange_rate` nunca modifican pagos históricos.
7. **Un único atributo nuevo en `task`**:
   - `task` **no** lleva `currency_id` ni `exchange_rate`; hereda `reference_currency_id` y `currency_id` desde su `tenant` y solo agrega **`price`**.

---

## 4. Especificación del Modelo ER (`doc/modelo-er.md`)

### 4.1. Nuevas Entidades (`fin/cur` y `fin/fxr`)

1. **`currency`** (`fin/cur`, tabla `currency`)
   - `BaseModel` / `BaseEntity` (5 campos base).
   - `code`: `varchar(10)`, `UNIQUE`, `NOT NULL` (ISO 4217 en mayúsculas: `USD`, `EUR`, `VES`, `COP`).
   - `name`: `varchar(80)`, `NOT NULL`.
   - `symbol`: `varchar(10)`, `NOT NULL` (`$`, `€`, `Bs.`).
   - `decimals`: `int`, `NOT NULL`, `DEFAULT 2` (rango `0..6`).
   - `is_base`: `boolean`, `NOT NULL`, `DEFAULT false` (solo **una** moneda contable base activa; violación → `409`).
   - `allows_subscription`: `boolean`, `NOT NULL`, `DEFAULT true` (`false` para `VES`).

2. **`exchange_rate`** (`fin/fxr`, tabla `exchange_rate`)
   - `BaseModel` / `BaseEntity` (5 campos base).
   - `from_currency_id`: `uuid`, `FK -> currency.id`, `NOT NULL`.
   - `to_currency_id`: `uuid`, `FK -> currency.id`, `NOT NULL` (`!== from_currency_id`; si son iguales → `400`).
   - `rate`: `decimal(18,6)`, `NOT NULL` (`> 0`; si `<= 0` → `400`).
   - `effective_at`: `timestamptz`, `NOT NULL`.
   - `source`: `varchar(50)`, `NULL` (ej. `BCV`, `Stripe`, `manual`).

### 4.2. Cambios en Entidades Existentes

| Entidad | Módulo | Campos Nuevos / Modificados | Reglas Clave |
| :--- | :--- | :--- | :--- |
| `tenant` | `tnt/tnt` | `country_code` (`varchar(2)`, default `'US'`), `reference_currency_id` (`FK -> currency.id`), `currency_id` (`FK -> currency.id`) | Cualquier moneda activa |
| `subscription` | `tnt/sub` | `currency_id` (`FK -> currency.id`), `amount` (`decimal(10,2)`, default `0`) | Requiere `allows_subscription = true` (`400` si no) |
| `payment` | `tnt/pay` | Reemplazar `currency` por `currency_id` (`FK -> currency.id`), `exchange_rate` (`decimal(18,6)`, default `1`), `base_amount` (`decimal(10,2)`) | Requiere `allows_subscription = true`; si no se envía `exchange_rate`, resolver tasa vigente a `paid_at ?? now()` y calcular `base_amount` |
| `task` | `tsk/tsk` | `price` (`decimal(10,2)`, default `0`, `>= 0`) | Filtros `price_min`, `price_max`; sin selectores de moneda |

---

## 5. Ejemplos de Referencia (Few-Shot)

| Escenario | Configuración Tenant | Suscripción / Pago | Operación en `task` |
| :--- | :--- | :--- | :--- |
| **1. Estados Unidos** | `country_code = "US"`, `reference_currency = USD`, `currency = USD` | Pago en `USD` vía Stripe (`exchange_rate = 1`, `base_amount = amount`) | `task.price = 50.00` → `$50.00` directo |
| **2. Venezuela** | `country_code = "VE"`, `reference_currency = USD`, `currency = VES` | Pago **solo en `USD`** (`allows_subscription = true`); `VES` rechazado con `400` | BCV vie `05/12`: `50.00`, lun `08/12`: `52.00`. Dom `07/12` usa `50.00`. `price = 30.00` → `$30.00` / `Bs. 1,500.00` (dom) o `Bs. 1,560.00` (lun) |
| **3. España** | `country_code = "ES"`, `reference_currency = EUR`, `currency = EUR` | Pago en `EUR` vía Stripe (`allows_subscription = true`). Si liquida en `USD`: `amount = 50.00` (`EUR`), `exchange_rate = 1.08`, `base_amount = 54.00` (`USD`) | `task.price = 30.00` → `€30.00` directo (tasa `1`) |

---

## 6. Plan de Implementación por Capa (Alineado a las Skills)

### Capa 1 — Contratos (`doc/api/`)
1. Verificar/completar `doc/api/currency.md`, `doc/api/exchange-rate.md` y `doc/api/README.md`.
2. Actualizar `doc/api/tenant.md`, `doc/api/subscription.md`, `doc/api/payment.md` y `doc/api/task.md` con los nuevos campos, filtros, validaciones (`400`/`409`) y ejemplos JSON.

### Capa 2 — Backends (`bck-nestjs/` y `bck-django/`)
1. **NestJS (`nestjs-crud`)**:
   - Prisma: crear `prisma/mod/fin/currency.prisma` y `prisma/mod/fin/exchange_rate.prisma`; actualizar `tenant.prisma`, `subscription.prisma`, `payment.prisma`, `task.prisma`.
   - Módulos `src/mod/fin/cur/` y `src/mod/fin/fxr/` (`module`, `controller`, `service` extendiendo `BaseCrudService` con 6 métodos flecha y sin `tenantScope`, `dto` con `BaseDto`/`@DtoField`/`BaseFilter`/`@UuidListFilter()`, `util` si hay hooks). Imports relativos `.js`, sin `import type` en clases de DI. Registrar en `AppModule`.
   - Endpoint adicional en `fxr.controller.ts`: `GET /exchange-rate/latest?from=<uuid>&to=<uuid>&at=<isoDate>` con `@Can(AppPolicy, 'read')`.
   - Actualizar `tnt`, `sub`, `pay`, `tsk` y `sed` (seed con `USD` base, `EUR`, `VES` `allows_subscription=false`, tasas de ejemplo y tenants `US`, `VE`, `ES`).
2. **Django (`django-crud`)**:
   - Auditar/completar `apps/fin/cur/` y `apps/fin/fxr/` (`BaseModel`, `StrictSerializer`, `BaseFilterSet` con `fields: list[str] = []`, `CrudModelViewSet`, `extend_schema_view` con `operation_id`s exactos, `tenant_field = None`, `GinIndex` + `TrigramExtension()` en primera migración).
   - Auditar/completar `tnt`, `sub`, `pay`, `tsk` y `sed` para paridad 100% con NestJS; añadir casos en `tests/test_isolation.py` y pruebas de tasa en fin de semana y rechazo de `VES` en `subscription`/`payment`.

### Capa 3 — Frontends (`frt-react/` y `frt-angular/`)
1. **Reglas compartidas (`react-crud` y `angular-crud`)**:
   - Estructura exacta de **6 archivos** por entidad en `fin/cur/` y `fin/fxr/`: `.type`, `.service`, `.list`, `.form`, `.detail`, `.page`.
   - **Sin barrel files** (`index.ts`), **sin `enum`** (usar tipos unión + `as const`), **named exports**, `verbatimModuleSyntax` + `erasableSyntaxOnly`, `entityName` singular en modales, controles compactos `h-[25px] text-xs`, `SelectFilter` para FKs (`1:N`), tokens `@theme` de Tailwind v4 (dark mode), e i18n `es`/`en` con paridad 100% de claves.
   - Rutas lazy protegidas por `RoleGuard` / `roleGuard` y enlaces en `sidebar`.
2. **React (`frt-react/`)**:
   - `src/mod/fin/cur/` y `src/mod/fin/fxr/` (`.tsx`/`.ts`), funciones flecha, **nunca** `setState` dentro de `finally` (regla React Compiler).
   - Actualizar `tnt`, `sub`, `pay`, `tsk` en `src/mod/` + `src/cor/i18n/translations.ts` + `src/cor/rtr/admin.tsx` + `src/shr/cmp/lyt/adm/sidebar.tsx`.
3. **Angular (`frt-angular/`)**:
   - `src/app/mod/fin/cur/` y `src/app/mod/fin/fxr/` (`.ts`), `@Service()`, `inject()`, Signal Forms (`@angular/forms/signals`: `form()`, `submit()`, `[formField]`), `@if`/`@for` con `track row.id`, `computed()`, sin `standalone: true` ni `OnPush` explícitos.
   - Actualizar `tnt`, `sub`, `pay`, `tsk` en `src/app/mod/` + `src/app/cor/i18n/translations.ts` + `src/app/cor/rtr/admin.routes.ts` + `src/app/shr/cmp/lyt/adm/sidebar.ts`.
4. **Comportamiento UI en módulos actualizados**:
   - `Tenant`: selectores de `country_code`, `reference_currency_id` y `currency_id`.
   - `Subscription` y `Payment`: selector filtrado a `allows_subscription = true`; en `Payment`, precarga de `exchange_rate` vigente (`GET /exchange-rate/latest`) y cálculo visual de `base_amount` y diferencial.
   - `Task`: campo `price` en formulario/detalle/tabla y visualización del equivalente convertido (`tenant.reference_currency_id` → `tenant.currency_id`) usando `exchange_rate` (sin selectores de moneda en `Task`).

---

## 7. Compuerta de Verificación Final (Obligatoria)

No des la tarea por terminada sin ejecutar y reportar la salida real de cada comando:

| Carpeta | Comandos de Verificación | Criterio de Éxito |
| :--- | :--- | :--- |
| `bck-nestjs/` | `npx prisma validate && npx prisma generate && npm run build && npm run lint` + tests | 0 errores, 0 warnings, tests en verde |
| `bck-django/` | `python manage.py check && python manage.py makemigrations --check --dry-run && python manage.py spectacular --validate --fail-on-warn --file /tmp/schema.yml && ruff check . && ruff format --check . && pytest -q` | Exit 0, 0 warnings OpenAPI, tests (incl. `test_isolation.py`) en verde |
| `frt-react/` | `npm run build && npm run lint && npm run test` (y `react-doctor` si aplica) | 0 errores TS/oxlint, paridad i18n, tests en verde |
| `frt-angular/` | `npm run build && npm run lint && npm test -- --watch=false` | 0 errores `ng build` / `ng lint`, paridad i18n, tests en verde |
