# API Contract — `ExchangeRate` (`/exchange-rate`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Políticas del controlador**:
  - `GET /exchange-rate`, `GET /exchange-rate/detail/:id` y `GET /exchange-rate/latest`: `read` (`tenant`, `admin`, `member`, `viewer`)
  - `POST`, `PATCH`, `DELETE`, `PATCH /restore`: `tenantOnly` (`tenant`)
- **Multi-tenant scope**: Catálogo global (sin `tenant_id`).

## 2. Modelo y Tipo TypeScript

```ts
export interface ExchangeRate {
  id: string; // UUID
  from_currency_id: string; // UUID (FK -> Currency.id)
  to_currency_id: string; // UUID (FK -> Currency.id)
  rate: string | number; // Decimal(18, 6) > 0
  effective_at: string; // ISO 8601
  source: string | null; // max 50 (ej. 'BCV', 'Stripe', 'manual')
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

## 3. Endpoints

| Método | Ruta | Política / Roles | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/exchange-rate` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `FilterExchangeRateDto` | `200` | `PaginatedResult<ExchangeRate>` |
| `GET` | `/exchange-rate/latest` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `from`, `to`, `at?` (ISO) | `200` | `ExchangeRate` |
| `GET` | `/exchange-rate/detail/:id` | `read` (`tenant`, `admin`, `member`, `viewer`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `ExchangeRate` |
| `POST` | `/exchange-rate/create` | `tenantOnly` (`tenant`) | Body: `CreateExchangeRateDto` | `201` | `ExchangeRate` |
| `PATCH` | `/exchange-rate/update/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Body: `UpdateExchangeRateDto` | `200` | `ExchangeRate` |
| `DELETE` | `/exchange-rate/delete/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/exchange-rate/restore/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `200` | `ExchangeRate` |

## 4. Payloads (`CreateExchangeRateDto` / `UpdateExchangeRateDto`)

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `from_currency_id` | `string` (UUID) | Sí | UUID v4 válido (`!== to_currency_id`) | `"550e8400-..."` |
| `to_currency_id` | `string` (UUID) | Sí | UUID v4 válido (`!== from_currency_id`) | `"660e8400-..."` |
| `rate` | `number` | Sí | Número `> 0` (Decimal 18,6) | `50.0` |
| `effective_at` | `string` (ISO date) | Sí | Fecha/hora ISO 8601 | `"2026-12-05T00:00:00.000Z"` |
| `source` | `string \| null` | No | Máx. `50` caracteres o `null` | `"BCV"` |

## 5. Query Parameters y Filtros (`GET /exchange-rate`)

Además de los parámetros base:

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `from_currency_id` | `string` (UUIDs) | Uno o varios UUIDs |
| `to_currency_id` | `string` (UUIDs) | Uno o varios UUIDs |
| `source_contains` | `string` | `source` contiene |
| `effective_at_from` | `string` (ISO date) | `effective_at >=` |
| `effective_at_to` | `string` (ISO date) | `effective_at <=` |

- **`search`**: busca en `['source']`.
- **`order_by` permitidos**: `id`, `from_currency_id`, `to_currency_id`, `rate`, `effective_at`, `source`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Regla de Resolución Vigente (`GET /exchange-rate/latest`)

- Busca el registro activo (`is_active = true`) con `from_currency_id = from`, `to_currency_id = to` y `effective_at <= (at ?? now())`, ordenado por `effective_at DESC, created_at DESC` (`LIMIT 1`).
- Permite que sábados, domingos y feriados hereden automáticamente la tasa del último día hábil (p. ej. viernes BCV).
- Si no existe tasa vigente para el par, retorna `404 Not Found`.
