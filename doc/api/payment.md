# API Contract — `Payment` (`/payment`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Política del controlador**: `@Can(AppPolicy, 'tenantOnly')` — **todos** los endpoints requieren rol `tenant`.
- **Multi-tenant scope**: No filtra por usuario; administra pagos vinculados a `subscription_id`.

## 2. Modelo y Tipo TypeScript

```ts
export type TrafficStatus = 'green' | 'yellow' | 'red';

export interface Payment {
  id: string; // UUID
  subscription_id: string; // UUID (FK -> Subscription.id)
  currency_id: string; // UUID (FK -> Currency.id, allows_subscription = true)
  amount: string | number; // Decimal(10, 2) serializado por Prisma
  exchange_rate: string | number; // Decimal(18, 6), snapshot histórico
  base_amount: string | number; // Decimal(10, 2), equivalente en moneda base
  status: TrafficStatus; // default 'green'
  paid_at: string | null; // ISO 8601 | null
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `N : 1` con `Subscription` (`subscription_id`, `onDelete: Cascade`).

## 3. Endpoints

| Método | Ruta | Política / Rol | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/payment` | `tenantOnly` (`tenant`) | Query: `FilterPaymentDto` | `200` | `PaginatedResult<Payment>` |
| `GET` | `/payment/detail/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Payment` |
| `POST` | `/payment/create` | `tenantOnly` (`tenant`) | Body: `CreatePaymentDto` | `201` | `Payment` |
| `PATCH` | `/payment/update/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID), Body: `UpdatePaymentDto` | `200` | `Payment` |
| `DELETE` | `/payment/delete/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/payment/restore/:id` | `tenantOnly` (`tenant`) | Path: `id` (UUID) | `200` | `Payment` |

## 4. Payloads (`CreatePaymentDto` / `UpdatePaymentDto`)

En `PATCH /payment/update/:id` todos los campos son opcionales (`PartialType(CreatePaymentDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `subscription_id` | `string` (UUID) | Sí | UUID v4 válido | `"550e8400-e29b-41d4-a716-446655440000"` |
| `currency_id` | `string` (UUID) | No | UUID v4 válido con `allows_subscription = true` (default moneda base) | `"660e8400-..."` |
| `amount` | `number` | Sí | Número `>= 0` (Decimal 10,2 en BD) | `29.99` |
| `exchange_rate` | `number` | No | Número `> 0` (si se omite, se resuelve desde `exchange_rate/latest` a `paid_at ?? now()`) | `1.08` |
| `status` | `TrafficStatus` | No | `'green' \| 'yellow' \| 'red'` (default `'green'`) | `"green"` |
| `paid_at` | `string \| null` | No | Fecha válida ISO 8601 o `null` | `"2026-12-03T12:00:00.000Z"` |

```json
// POST /payment/create
{
  "subscription_id": "550e8400-e29b-41d4-a716-446655440000",
  "amount": 29.99,
  "currency_id": "660e8400-e29b-41d4-a716-446655440001",
  "status": "green",
  "paid_at": "2026-12-03T12:00:00.000Z"
}
```

## 5. Query Parameters y Filtros (`GET /payment`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `subscription_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `currency_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `amount_min` | `number` (`>= 0`) | Monto mínimo (`>=`) |
| `amount_max` | `number` (`>= 0`) | Monto máximo (`<=`) |
| `base_amount_min` | `number` (`>= 0`) | Monto base mínimo (`>=`) |
| `base_amount_max` | `number` (`>= 0`) | Monto base máximo (`<=`) |
| `status` | `TrafficStatus` | Coincidencia exacta (`green`, `yellow`, `red`) |
| `paid_at` | `string` (ISO date) | Día UTC exacto (`YYYY-MM-DD`) |
| `paid_at_from` | `string` (ISO date) | `paid_at >=` |
| `paid_at_to` | `string` (ISO date) | `paid_at <=` |

- **`search`**: sin búsqueda de texto libre (`stringFields: []`).
- **`order_by` permitidos**: `id`, `subscription_id`, `currency_id`, `amount`, `exchange_rate`, `base_amount`, `status`, `paid_at`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Efectos Secundarios y Reglas de Negocio

- **Sincronización automática en cascada (`afterWrite` en transacción)**:
  - Si `status === 'green'` al crear o actualizar: reactiva la `Subscription` (`status: 'green'`, `is_active: true`, `deleted_at: null`) **y** reactiva el `Tenant` asociado (`is_active: true`, `deleted_at: null`).
  - Si `status === 'red'` al crear o actualizar: marca la `Subscription` con `status: 'red'` **y** desactiva el `Tenant` asociado (`is_active: false`, `deleted_at: now()`).
  - Si `status === 'yellow'`: no modifica `Subscription` ni `Tenant`.
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`).
