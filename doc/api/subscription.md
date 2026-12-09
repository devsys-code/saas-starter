# API Contract — `Subscription` (`/subscription`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Política del controlador**: `@Can(AppPolicy, 'tenantOnly')` — **todos** los endpoints requieren rol `tenant`.
- **Multi-tenant scope**: No filtra por usuario; administra suscripciones de cualquier `tenant_id`.

## 2. Modelo y Tipo TypeScript

```ts
export type TrafficStatus = 'green' | 'yellow' | 'red';

export interface Subscription {
  id: string; // UUID
  tenant_id: string; // UUID (FK única -> Tenant.id)
  currency_id: string; // UUID (FK -> Currency.id, allows_subscription = true)
  plan_name: string; // max 50
  amount: string | number; // Decimal(10, 2) >= 0, default 0
  status: TrafficStatus; // default 'green'
  start_date: string; // ISO 8601 (default now)
  end_date: string | null; // ISO 8601 | null
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `1 : 1` con `Tenant` (`tenant_id` único, `onDelete: Cascade`).
- `1 : N` con `Payment` (`payment.subscription_id`).

## 3. Endpoints

| Método | Ruta | Política / Rol | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/subscription` | `tenantOnly` (`tenant`) | Query: `FilterSubscriptionDto` | `200` | `PaginatedResult<Subscription>` |
| `GET` | `/subscription/detail/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Subscription` |
| `POST` | `/subscription/create` | `tenantOnly` (`tenant`) | Body: `CreateSubscriptionDto` | `201` | `Subscription` |
| `PATCH` | `/subscription/update/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Body: `UpdateSubscriptionDto` | `200` | `Subscription` |
| `DELETE` | `/subscription/delete/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/subscription/restore/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `200` | `Subscription` |

## 4. Payloads (`CreateSubscriptionDto` / `UpdateSubscriptionDto`)

En `PATCH /subscription/update/:id` todos los campos son opcionales (`PartialType(CreateSubscriptionDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `tenant_id` | `string` (UUID) | Sí | UUID v4 válido, único por tenant | `"550e8400-e29b-41d4-a716-446655440000"` |
| `currency_id` | `string` (UUID) | No | UUID v4 válido con `allows_subscription = true` (default moneda base) | `"660e8400-..."` |
| `plan_name` | `string` | Sí | Máx. `50` caracteres | `"pro"` |
| `amount` | `number` | No | Número `>= 0` (Decimal 10,2, default `0`) | `29.99` |
| `status` | `TrafficStatus` | No | `'green' \| 'yellow' \| 'red'` (default `'green'`) | `"green"` |
| `start_date` | `string` (ISO date) | No | Fecha válida ISO 8601 | `"2026-12-03T00:00:00.000Z"` |
| `end_date` | `string \| null` | No | Fecha válida ISO 8601 o `null` | `"2027-01-03T00:00:00.000Z"` |

```json
// POST /subscription/create
{
  "tenant_id": "550e8400-e29b-41d4-a716-446655440000",
  "plan_name": "pro",
  "status": "green",
  "start_date": "2026-12-03T00:00:00.000Z",
  "end_date": "2027-01-03T00:00:00.000Z"
}
```

## 5. Query Parameters y Filtros (`GET /subscription`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `tenant_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `plan_name_starts` | `string` | `plan_name` inicia con |
| `plan_name_ends` | `string` | `plan_name` termina con |
| `plan_name_contains` | `string` | `plan_name` contiene |
| `status` | `TrafficStatus` | Coincidencia exacta (`green`, `yellow`, `red`) |
| `start_date` | `string` (ISO date) | Día UTC exacto (`YYYY-MM-DD`) |
| `start_date_from` | `string` (ISO date) | `start_date >=` |
| `start_date_to` | `string` (ISO date) | `start_date <=` |
| `end_date` | `string` (ISO date) | Día UTC exacto (`YYYY-MM-DD`) |
| `end_date_from` | `string` (ISO date) | `end_date >=` |
| `end_date_to` | `string` (ISO date) | `end_date <=` |

- **`search`**: busca en `['plan_name']`.
- **`order_by` permitidos**: `id`, `tenant_id`, `currency_id`, `plan_name`, `amount`, `status`, `start_date`, `end_date`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Efectos Secundarios y Reglas de Negocio

- **Sincronización automática con `Tenant` (`afterWrite` en transacción)**:
  - Si `status === 'red'` al crear o actualizar: desactiva el `Tenant` asociado (`is_active: false`, `deleted_at: now()`).
  - Si `status === 'green'` al crear o actualizar: reactiva el `Tenant` asociado (`is_active: true`, `deleted_at: null`).
  - Si `status === 'yellow'`: no modifica el estado de `Tenant`.
- **Unicidad**: cada `tenant_id` solo puede tener una `Subscription` (`409 Conflict` si se repite).
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`, `409`).
