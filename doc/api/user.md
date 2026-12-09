# API Contract — `User` (`/user`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Política del controlador**: `@Can(AppPolicy, 'adminOnly')` a nivel de clase, con override `@Can(AppPolicy, 'read')` en `listUser` y `detailUser`.
- **Multi-tenant scope (`tenantScope: true`)**:
  - `admin`, `member`, `viewer`: solo leen usuarios de su propio `tenant_id`. Al crear como `admin`, `tenant_id` se asigna automáticamente desde el usuario autenticado (y al actualizar, se ignora cualquier `tenant_id` enviado).
  - `tenant`: accede a usuarios de todos los tenants y **debe** enviar `tenant_id` en `POST /user/create` (`400` si falta).

## 2. Modelo y Tipo TypeScript

El servicio proyecta `userSelect`, por lo que **`password` nunca se retorna** en ninguna respuesta (`list`, `detail`, `create`, `update`, `restore`).

```ts
export type UserRole = 'tenant' | 'admin' | 'member' | 'viewer';

export interface SafeUser {
  id: string; // UUID
  tenant_id: string; // UUID (FK -> Tenant.id)
  email: string; // max 150, único por tenant_id
  role: UserRole; // default 'member'
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `N : 1` con `Tenant` (`tenant_id`, `onDelete: Cascade`).
- `1 : 1` con `Person` (`person.user_id`).
- `1 : N` con `Task` (`task.user_id`).

## 3. Endpoints

| Método | Ruta | Política / Roles | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/user` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `FilterUserDto` | `200` | `PaginatedResult<SafeUser>` |
| `GET` | `/user/detail/:id` | `read` (`tenant`, `admin`, `member`, `viewer`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `SafeUser` |
| `POST` | `/user/create` | `adminOnly` (`tenant`, `admin`) | Body: `CreateUserDto` | `201` | `SafeUser` |
| `PATCH` | `/user/update/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID), Body: `UpdateUserDto` | `200` | `SafeUser` |
| `DELETE` | `/user/delete/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/user/restore/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `200` | `SafeUser` |

## 4. Payloads (`CreateUserDto` / `UpdateUserDto`)

En `PATCH /user/update/:id` todos los campos son opcionales (`PartialType(CreateUserDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `tenant_id` | `string` (UUID) | Solo rol `tenant` | UUID v4; opcional para `admin` (se sobreescribe con el del usuario) | `"550e8400-e29b-41d4-a716-446655440000"` |
| `email` | `string` (email) | Sí | Email válido, máx. `150` caracteres, único dentro del tenant | `"ana@acme.com"` |
| `password` | `string` | Sí | Mín. `8` caracteres (se hashea en backend) | `"StrongPass123!"` |
| `role` | `UserRole` | No | `'tenant' \| 'admin' \| 'member' \| 'viewer'` (default `'member'`). Solo el rol `tenant` puede asignar `'tenant'` (`403` en otro caso) | `"member"` |

```json
// POST /user/create (como admin)
{
  "email": "ana@acme.com",
  "password": "StrongPass123!",
  "role": "member"
}
```

## 5. Query Parameters y Filtros (`GET /user`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `tenant_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `email_starts` | `string` | `email` inicia con |
| `email_ends` | `string` | `email` termina con |
| `email_contains` | `string` | `email` contiene |
| `role` | `UserRole` | Coincidencia exacta (`tenant`, `admin`, `member`, `viewer`) |

- **`search`**: busca en `['email']`.
- **`order_by` permitidos**: `id`, `tenant_id`, `email`, `role`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Reglas de Negocio y Errores

- **Hash de contraseña**: `password` se hashea automáticamente con `PasswordHasher` en `create` y `update` (solo si se envía `password` en `PATCH`).
- **Unicidad**: índice único compuesto `@@unique([tenant_id, email])`; duplicar `email` en el mismo tenant retorna `409 Conflict`.
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`, `409`).
