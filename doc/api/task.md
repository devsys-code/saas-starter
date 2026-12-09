# API Contract — `Task` (`/task`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Multi-tenant scope (`tenantScope: true`)**:
  - Roles `admin`, `member`, `viewer`: solo ven/operan tareas de su propio `tenant_id`. Al crear, `tenant_id` se asigna automáticamente desde el usuario autenticado (y al actualizar, se ignora cualquier `tenant_id` enviado).
  - Rol `tenant`: ve tareas de todos los tenants y **debe** enviar `tenant_id` en `POST /task/create` (`400` si falta).

## 2. Modelo y Tipo TypeScript

```ts
export type TrafficStatus = 'green' | 'yellow' | 'red';

export interface Task {
  id: string; // UUID
  tenant_id: string; // UUID (FK -> Tenant.id)
  user_id: string | null; // UUID | null (FK -> User.id)
  title: string; // max 150
  description: string | null; // text | null
  price: string | number; // Decimal(10, 2) >= 0, default 0
  status: TrafficStatus; // default 'yellow'
  due_date: string | null; // respuesta: ISO 8601 | null
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `N : 1` con `Tenant` (`tenant_id`, `onDelete: Cascade`).
- `N : 1` opcional con `User` (`user_id`, `onDelete: SetNull`).

## 3. Endpoints

| Método | Ruta | Política / Roles | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/task` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `FilterTaskDto` | `200` | `PaginatedResult<Task>` |
| `GET` | `/task/detail/:id` | `read` (`tenant`, `admin`, `member`, `viewer`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Task` |
| `POST` | `/task/create` | `write` (`tenant`, `admin`, `member`) | Body: `CreateTaskDto` | `201` | `Task` |
| `PATCH` | `/task/update/:id` | `write` (`tenant`, `admin`, `member`) | Path: `id` (UUID), Body: `UpdateTaskDto` | `200` | `Task` |
| `DELETE` | `/task/delete/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/task/restore/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `200` | `Task` |

## 4. Payloads (`CreateTaskDto` / `UpdateTaskDto`)

En `PATCH /task/update/:id` todos los campos son opcionales (`PartialType(CreateTaskDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `tenant_id` | `string` (UUID) | Solo rol `tenant` | UUID v4; opcional para `admin`/`member` (se sobreescribe con el del usuario) | `"550e8400-e29b-41d4-a716-446655440000"` |
| `user_id` | `string \| null` | No | UUID v4 o `null` | `"660e8400-e29b-41d4-a716-446655440001"` |
| `title` | `string` | Sí | Máx. `150` caracteres | `"Configurar base de datos PostgreSQL"` |
| `description` | `string \| null` | No | Máx. `2000` caracteres o `null` | `"Ejecutar migración inicial con Prisma"` |
| `price` | `number` | No | Número `>= 0` (Decimal 10,2, default `0`) | `30.0` |
| `status` | `TrafficStatus` | No | `'green' \| 'yellow' \| 'red'` (default `'yellow'`) | `"yellow"` |
| `due_date` | `string \| null` | No | Fecha `YYYY-MM-DD` o `null` (se guarda a las 00:00 UTC) | `"2026-12-10"` |

```json
// POST /task/create (como admin o member)
{
  "user_id": "660e8400-e29b-41d4-a716-446655440001",
  "title": "Configurar base de datos PostgreSQL",
  "description": "Ejecutar migración inicial con Prisma",
  "status": "yellow",
  "due_date": "2026-12-10"
}
```

## 5. Query Parameters y Filtros (`GET /task`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `tenant_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `user_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `title_starts` | `string` | `title` inicia con |
| `title_ends` | `string` | `title` termina con |
| `title_contains` | `string` | `title` contiene |
| `description_starts` | `string` | `description` inicia con |
| `description_ends` | `string` | `description` termina con |
| `description_contains` | `string` | `description` contiene |
| `status` | `TrafficStatus` | Coincidencia exacta (`green`, `yellow`, `red`) |
| `price_min` | `number` (`>= 0`) | Precio mínimo (`>=`) |
| `price_max` | `number` (`>= 0`) | Precio máximo (`<=`) |
| `due_date` | `string` (ISO date) | Día UTC exacto (`YYYY-MM-DD`) |
| `due_date_from` | `string` (ISO date) | `due_date >=` |
| `due_date_to` | `string` (ISO date) | `due_date <=` |

- **`search`**: busca en `['title', 'description']`.
- **`order_by` permitidos**: `id`, `tenant_id`, `user_id`, `title`, `price`, `status`, `due_date`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Reglas de Negocio y Errores

- **Transformación de fechas**: `due_date` se convierte a `Date` en `transformCreate` y `transformUpdate`.
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`).
