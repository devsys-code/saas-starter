# API Contract — `Tenant` (`/tenant`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Política del controlador**: `@Can(AppPolicy, 'tenantOnly')` — **todos** los endpoints requieren rol `tenant`.
- **Multi-tenant scope**: Modelo raíz global (no filtra por `tenant_id` del usuario).

## 2. Modelo y Tipo TypeScript

```ts
export interface Tenant {
  id: string; // UUID
  name: string; // max 120
  slug: string; // unique, max 80, /^[a-z0-9-]+$/
  country_code: string; // max 2, default 'US'
  reference_currency_id: string; // UUID (FK -> Currency.id)
  currency_id: string; // UUID (FK -> Currency.id)
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `1 : 1` con `Subscription` (`subscription.tenant_id` único).
- `1 : N` con `User` (`user.tenant_id`).
- `1 : N` con `Task` (`task.tenant_id`).

## 3. Endpoints

| Método | Ruta | Política / Rol | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/tenant` | `tenantOnly` (`tenant`) | Query: `FilterTenantDto` | `200` | `PaginatedResult<Tenant>` |
| `GET` | `/tenant/detail/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Tenant` |
| `POST` | `/tenant/create` | `tenantOnly` (`tenant`) | Body: `CreateTenantDto` | `201` | `Tenant` |
| `PATCH` | `/tenant/update/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Body: `UpdateTenantDto` | `200` | `Tenant` |
| `DELETE` | `/tenant/delete/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/tenant/restore/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `200` | `Tenant` |

## 4. Payloads (`CreateTenantDto` / `UpdateTenantDto`)

En `PATCH /tenant/update/:id` todos los campos son opcionales (`PartialType(CreateTenantDto)`). No enviar `null` en campos no-nullable ni propiedades fuera del DTO.

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `name` | `string` | Sí | Máx. `120` caracteres, no vacío | `"Acme Corp"` |
| `slug` | `string` | Sí | Único, máx. `80` caracteres, patrón `/^[a-z0-9-]+$/` | `"acme-corp"` |
| `country_code` | `string` | No | ISO 3166-1 alfa-2 (`2` caracteres, default `"US"`) | `"VE"` |
| `reference_currency_id` | `string` (UUID) | No | UUID v4 válido (default moneda base `USD`) | `"550e8400-..."` |
| `currency_id` | `string` (UUID) | No | UUID v4 válido (default moneda base `USD`) | `"660e8400-..."` |

```json
// POST /tenant/create
{
  "name": "Acme Corp",
  "slug": "acme-corp"
}
```

```json
// PATCH /tenant/update/:id
{
  "name": "Acme Corporation"
}
```

## 5. Query Parameters y Filtros (`GET /tenant`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `name_starts` | `string` | `name` inicia con |
| `name_ends` | `string` | `name` termina con |
| `name_contains` | `string` | `name` contiene |
| `slug` | `string` | Coincidencia exacta por `slug` |
| `country_code` | `string` | Coincidencia exacta por `country_code` |
| `reference_currency_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `currency_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |

- **`search`**: busca en `['name']`.
- **`order_by` permitidos**: `id`, `name`, `slug`, `country_code`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Reglas de Negocio y Errores

- **Unicidad**: `slug` es único; duplicarlo retorna `409 Conflict`.
- **Cascada en BD**: eliminar físicamente en BD aplicaría `onDelete: Cascade` sobre `Subscription`, `User` y `Task`, pero la API solo realiza soft-delete (`is_active: false`, `deleted_at: Date`).
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`, `409`).
