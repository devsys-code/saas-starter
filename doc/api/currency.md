# API Contract — `Currency` (`/currency`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Políticas del controlador**:
  - `GET /currency` y `GET /currency/detail/:id`: `read` (`tenant`, `admin`, `member`, `viewer`)
  - `POST`, `PATCH`, `DELETE`, `PATCH /restore`: `tenantOnly` (`tenant`)
- **Multi-tenant scope**: Catálogo global (sin `tenant_id`).

## 2. Modelo y Tipo TypeScript

```ts
export interface Currency {
  id: string; // UUID
  code: string; // unique, max 10 (ej. 'USD', 'EUR', 'VES')
  name: string; // max 80
  symbol: string; // max 10 (ej. '$', '€', 'Bs.')
  decimals: number; // int >= 0, default 2
  is_base: boolean; // default false (solo una activa)
  allows_subscription: boolean; // default true (false para VES)
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

## 3. Endpoints

| Método | Ruta | Política / Roles | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/currency` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `FilterCurrencyDto` | `200` | `PaginatedResult<Currency>` |
| `GET` | `/currency/detail/:id` | `read` (`tenant`, `admin`, `member`, `viewer`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Currency` |
| `POST` | `/currency/create` | `tenantOnly` (`tenant`) | Body: `CreateCurrencyDto` | `201` | `Currency` |
| `PATCH` | `/currency/update/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Body: `UpdateCurrencyDto` | `200` | `Currency` |
| `DELETE` | `/currency/delete/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/currency/restore/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `200` | `Currency` |

## 4. Payloads (`CreateCurrencyDto` / `UpdateCurrencyDto`)

En `PATCH /currency/update/:id` todos los campos son opcionales (`PartialType(CreateCurrencyDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `code` | `string` | Sí | Único, máx. `10` caracteres, mayúsculas | `"VES"` |
| `name` | `string` | Sí | Máx. `80` caracteres | `"Bolívar"` |
| `symbol` | `string` | Sí | Máx. `10` caracteres | `"Bs."` |
| `decimals` | `number` | No | Entero `0..6` (default `2`) | `2` |
| `is_base` | `boolean` | No | Booleano (default `false`) | `false` |
| `allows_subscription` | `boolean` | No | Booleano (default `true`) | `false` |

## 5. Query Parameters y Filtros (`GET /currency`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `code` | `string` | Coincidencia exacta por `code` |
| `name_contains` | `string` | `name` contiene |
| `is_base` | `boolean` | Filtra por moneda base |
| `allows_subscription` | `boolean` | Filtra por soporte en suscripciones/pagos |

- **`search`**: busca en `['code', 'name']`.
- **`order_by` permitidos**: `id`, `code`, `name`, `decimals`, `is_base`, `allows_subscription`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Reglas de Negocio y Errores

- `code` único (`409 Conflict`).
- Solo puede existir **una** moneda activa con `is_base: true`; intentar crear/actualizar/restaurar otra con `is_base: true` retorna `409 Conflict`.
