# API Tenant (módulo `tnt`): guía para frontend

- **Base URL:**
  - `bck-ns`: `/api/tenant` (sin barra final)
  - `bck-dj` / `bck-fa`: `/api/tenant/` (con barra final)
- **Autenticación:** Bearer JWT (`role = 'tenant'` requerido).
- **Tabla:** `tnt_tenant`.

## Modelo `Tenant`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `name` | string | sí | **obligatorio** | 1–120 caracteres |
| `slug` | string | sí | **obligatorio** | 1–80 caracteres, único, normalizado a minúsculas |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | ISO 8601 UTC |
| `deleted_at` | datetime \| null | sí | no | fecha del borrado lógico |

## Endpoints (6 operaciones CRUD)
- `GET /api/tenant` (listado paginado, `ordering`, `search`, filtros)
- `GET /api/tenant/{id}` (detalle, `?is_active=false` para eliminados)
- `POST /api/tenant/create` (crear)
- `PATCH /api/tenant/{id}/update` (actualizar parcial o completo)
- `PATCH /api/tenant/{id}/delete` (borrado lógico)
- `PATCH /api/tenant/{id}/restore` (restaurar)
