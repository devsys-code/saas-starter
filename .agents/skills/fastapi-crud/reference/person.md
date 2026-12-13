# API Person (módulo `usr`): guía para frontend

- **Base URL:**
  - `bck-ns`: `/api/person` (sin barra final)
  - `bck-dj` / `bck-fa`: `/api/person/` (con barra final)
- **Autenticación:** Bearer JWT (`tenant`, `admin`, `member` para su propio perfil, `viewer` solo lectura activa).
- **Tabla:** `usr_person`.

## Modelo `Person`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `user_id` | uuid | sí | **obligatorio** al crear | FK única (1:1) → `usr_user.id` |
| `first_name` | string | sí | **obligatorio** | 1–80 caracteres |
| `last_name` | string | sí | **obligatorio** | 1–80 caracteres |
| `phone` | string \| null | sí | opcional | máx. 30 caracteres |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | ISO 8601 UTC |
| `deleted_at` | datetime \| null | sí | no | fecha del borrado lógico |

## Endpoints (6 operaciones CRUD)
- `GET /api/person`, `GET /api/person/{id}`, `POST /api/person/create`, `PATCH /api/person/{id}/update`, `PATCH /api/person/{id}/delete`, `PATCH /api/person/{id}/restore`.
