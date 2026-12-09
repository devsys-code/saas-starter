# API Contract — `Person` (`/person`)

## 1. Autenticación, Headers y Permisos

- **Base URL**: `http://localhost:3000`
- **Headers**: `Authorization: Bearer <accessToken>`, `Content-Type: application/json`
- **Multi-tenant scope (`tenantWhere`)**:
  - `Person` no tiene columna `tenant_id`; el aislamiento se aplica de forma indirecta por relación: `user: { tenant_id: user.tenant_id }` para roles distintos de `tenant`.
  - Rol `tenant`: accede sin restricción de tenant.

## 2. Modelo y Tipo TypeScript

```ts
export interface Person {
  id: string; // UUID
  user_id: string; // UUID (FK única -> User.id)
  tenant_id?: string; // UUID del usuario vinculado
  email?: string; // email del usuario vinculado
  role?: 'tenant' | 'admin' | 'member' | 'viewer';
  first_name: string; // max 80
  last_name: string; // max 80
  phone: string | null; // max 30 | null
  is_active: boolean;
  created_at: string; // ISO 8601
  updated_at: string; // ISO 8601
  deleted_at: string | null; // ISO 8601 | null
}
```

### Relaciones (Prisma)
- `1 : 1` con `User` (`user_id` único, `onDelete: Cascade`).

## 3. Endpoints

| Método | Ruta | Política / Roles | Parámetros | Status | Respuesta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/person` | `read` (`tenant`, `admin`, `member`, `viewer`) | Query: `FilterPersonDto` | `200` | `PaginatedResult<Person>` |
| `GET` | `/person/detail/:id` | `read` (`tenant`, `admin`, `member`, `viewer`) | Path: `id` (UUID), Query: `is_active` (`boolean`, default `true`) | `200` | `Person` |
| `POST` | `/person/create` | `adminOnly` (`tenant`, `admin`) | Body: `CreatePersonDto` (crea `User` + `Person` en transacción) | `201` | `Person` |
| `PATCH` | `/person/update/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID), Body: `UpdatePersonDto` (actualiza `Person` y `User`) | `200` | `Person` |
| `DELETE` | `/person/delete/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `204` | Sin cuerpo (soft-delete) |
| `PATCH` | `/person/restore/:id` | `adminOnly` (`tenant`, `admin`) | Path: `id` (UUID) | `200` | `Person` |

## 4. Payloads (`CreatePersonDto` / `UpdatePersonDto`)

En `PATCH /person/update/:id` todos los campos son opcionales (`PartialType(CreatePersonDto)`).

| Campo | Tipo | Requerido (Create) | Reglas de validación | Ejemplo |
| :--- | :--- | :--- | :--- | :--- |
| `first_name` | `string` | Sí | Máx. `80` caracteres | `"Ana"` |
| `last_name` | `string` | Sí | Máx. `80` caracteres | `"García"` |
| `phone` | `string \| null` | No | Máx. `30` caracteres o `null` | `"+591 70000000"` |
| `email` | `string` (email) | Sí | Email válido, máx. `150` caracteres, único por tenant (`409`) | `"ana@empresa.com"` |
| `password` | `string` | Sí | `6..128` caracteres (se hashea en backend) | `"Secret123*"` |
| `role` | `UserRole` | No | `'tenant' \| 'admin' \| 'member' \| 'viewer'` (default `'member'`) | `"member"` |
| `tenant_id` | `string` (UUID) | Solo rol `tenant` | UUID v4; ignorado para otros roles | `"550e8400-..."` |

```json
// POST /person/create
{
  "first_name": "Ana",
  "last_name": "García",
  "email": "ana@empresa.com",
  "password": "Secret123*",
  "first_name": "Ana",
  "last_name": "García",
  "phone": "+591 70000000"
}
```

## 5. Query Parameters y Filtros (`GET /person`)

Además de los parámetros base (`page`, `size`, `id`, `is_active`, `search`, `order_by`, `order_dir`, `created_at`, `created_at_from`, `created_at_to`):

| Parámetro | Tipo | Descripción |
| :--- | :--- | :--- |
| `user_id` | `string` (UUIDs) | Uno o varios UUIDs separados por coma |
| `first_name_starts` | `string` | `first_name` inicia con |
| `first_name_ends` | `string` | `first_name` termina con |
| `first_name_contains` | `string` | `first_name` contiene |
| `last_name_starts` | `string` | `last_name` inicia con |
| `last_name_ends` | `string` | `last_name` termina con |
| `last_name_contains` | `string` | `last_name` contiene |
| `phone_starts` | `string` | `phone` inicia con |
| `phone_ends` | `string` | `phone` termina con |
| `phone_contains` | `string` | `phone` contiene |

- **`search`**: busca en `['first_name', 'last_name', 'phone']`.
- **`order_by` permitidos**: `id`, `user_id`, `first_name`, `last_name`, `phone`, `is_active`, `created_at`, `updated_at`, `deleted_at`.

## 6. Reglas de Negocio y Errores

- **Unicidad**: `user_id` es único (`1:1` con `User`); intentar crear una segunda persona para el mismo usuario retorna `409 Conflict`.
- **Errores**: `{ statusCode, message, path, timestamp }` (`400`, `401`, `403`, `404`, `409`).
