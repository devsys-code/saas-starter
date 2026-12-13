# API User (módulo `usr`): guía para frontend

- **Base URL:**
  - `bck-ns`: `/api/user` (sin barra final)
  - `bck-dj` / `bck-fa`: `/api/user/` (con barra final)
- **Autenticación:** Bearer JWT (`role` en `tenant | admin`; `admin` aislado a su `tenant_id`).
- **Tabla:** `usr_user`.

## Modelo `User`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `tenant_id` | uuid | sí | opcional (`tenant`) | FK → `tnt_tenant.id`, inyectado desde el contexto |
| `email` | string | sí | **obligatorio** | 3–150 caracteres, único por tenant, minúsculas |
| `password` | string | **no** | **obligatorio** al crear | mín. 6 caracteres, hash `scrypt` |
| `role` | `tenant` \| `admin` \| `member` \| `viewer` | sí | opcional | por defecto `member` |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | ISO 8601 UTC |
| `deleted_at` | datetime \| null | sí | no | fecha del borrado lógico |

## Endpoints (6 operaciones CRUD)
- `GET /api/user`, `GET /api/user/{id}`, `POST /api/user/create`, `PATCH /api/user/{id}/update`, `PATCH /api/user/{id}/delete`, `PATCH /api/user/{id}/restore`.
