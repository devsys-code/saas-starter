# API Task (módulo `tsk`): guía para frontend

- **Base URL:** `http://localhost:8000/api/task/` (las rutas **terminan en `/`**; sin barra se recibe 307)
- **Formato:** JSON, fechas ISO 8601 UTC (`2026-12-10T21:47:32.993778Z`), ids UUID v7.
- **Autenticación:** no requerida actualmente.
- **Swagger:** `GET /docs`, esquema en `GET /openapi.json`.

## Modelo `Task`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `title` | string | sí | **obligatorio** al crear | 1–200 caracteres, se recortan espacios, sin NUL, no admite `null` |
| `description` | string \| null | sí | opcional | máx. 2000, sin NUL |
| `status` | `red` \| `yellow` \| `green` | sí | opcional | por defecto `yellow`, no admite `null` en PATCH |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | |

Campos extra en el body → 422 `extra_forbidden`.

## Endpoints (solo estas 6 operaciones)

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/task/` | — | 200 paginado |
| Detalle | `GET /api/task/{id}/` | — | 200 |
| Crear | `POST /api/task/create/` | `title`, `description?`, `status?` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/task/{id}/update/` | cualquier subconjunto de `title`, `description`, `status`, o todos | 200 |
| Borrar (lógico) | `PATCH /api/task/{id}/delete/` | — | 200 (`is_active=false`) |
| Restaurar | `PATCH /api/task/{id}/restore/` | — | 200 (`is_active=true`) |

### Crear
```http
POST /api/task/create/
{"title": "Revisar arquitectura", "description": "Detalle opcional", "status": "yellow"}
```
Respuesta 201:
```json
{
  "id": "01950000-0000-7000-8000-000000000001",
  "title": "Revisar arquitectura",
  "description": "Detalle opcional",
  "status": "yellow",
  "is_active": true,
  "created_at": "2026-12-10T21:47:32.993778Z",
  "updated_at": "2026-12-10T21:47:32.993778Z",
  "deleted_at": null
}
```

### Detalle
`GET /api/task/{id}/` devuelve el registro si está activo; `?is_active=false` lo devuelve si está borrado. Un UUID mal formado da 422; uno inexistente, 404 `{"detail": "Task not found"}`.

### Actualizar (parcial o completa)
- `PATCH /api/task/{id}/update/` se usa **tanto para actualizar un solo campo como para reemplazar todos**. No existe `PUT` ni `DELETE`: `PUT /api/task/{id}/update/` devuelve 405.
- Con un subconjunto de campos cambia solo esos y deja el resto. Con todos los campos reemplaza todos.
- `{"description": null}` lo borra.
- `{}` devuelve el objeto sin cambios.
- `{"title": null}` o `{"status": null}` → 422 `Field cannot be null`.

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{
  "id": "01950000-0000-7000-8000-000000000001",
  "title": "Revisar arquitectura",
  "description": "Detalle opcional",
  "status": "yellow",
  "is_active": false,
  "created_at": "2026-12-10T21:47:32.993778Z",
  "updated_at": "2026-12-10T21:48:00.000000Z",
  "deleted_at": "2026-12-10T21:48:00.000000Z"
}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404 `{"detail": "Task not found"}`.

## Listado: filtros (combinables con AND)

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` | uno o varios |
| `status` | `status=red,yellow` | inválido → 422 `{"detail": "status: invalid value, expected one of ['red', 'yellow', 'green']"}` |
| `is_active` | `is_active=false` | por defecto solo activos |
| `title`, `description` | `title=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` / `__startswith` / `__endswith` | `title__startswith=Rev` | sin distinguir mayúsculas |
| `<campo>__exact` | `title__exact=Revisar` | igualdad sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` (y `__date`) | `created_at=2026-12-10` | día completo UTC |
| `<fecha>__range` | `deleted_at__range=2026-01-01,2026-12-31` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | fecha inválida → 422 `{"detail": "created_at: invalid date"}` |

- `%` y `_` se buscan literalmente.
- Repetir un parámetro da 422 (`"<param>: repeated query parameter is not allowed"`).
- Un parámetro desconocido da 422 (`"<param>: unknown query parameter"`).
- Filtrar por `deleted_at*` sin `is_active` devuelve solo borrados.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `title`, `description` contienen el texto, sin distinguir mayúsculas;
- `status` coincide exactamente (`red`, `yellow`, `green`, sensible a mayúsculas);
- `id` es igual si el texto es un UUID.

## Ordenamiento (`ordering`)
- Campos: `id`, `title`, `description`, `status`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
- `-` para descendente; varios separados por coma (`ordering=status,-created_at`).
- Por defecto: `-created_at`.
- Campo inválido → 422 `{"detail": "ordering: invalid field 'nonexistent'"}`.

## Paginación
- `page` (1 por defecto, máx. 1.000.000) y `size` (10 por defecto, **1–1000**; `size=1001` → 422).
- `size=0` devuelve **todos** los registros (`page=1, size=0, next=null, previous=null, first=1, last=1`).
- `next` y `previous` son números de página.

```json
{"count": 1, "page": 1, "size": 10, "next": null, "previous": null, "first": 1, "last": 1, "results": [{...}]}
```

## Errores

| Código | Cuándo | Cuerpo |
|---|---|---|
| 422 | validación de query | `{"detail": "<param>: <mensaje>"}` |
| 422 | validación de body, ruta, `page` o `size` | `{"detail": [{"type": "...", "loc": ["body", "<campo>"], "msg": "..."}]}` |
| 422 | restricción de BD | `{"detail": "Database integrity constraint violated"}` |
| 400 | dato inválido para la columna | `{"detail": "Invalid data for database column"}` |
| 404 | no existe o transición inválida | `{"detail": "Task not found"}` |
| 405 | método no permitido (`PUT`/`DELETE`) | `{"detail": "Method Not Allowed"}` |
| 413 | body > 1 MiB | `{"detail": "Request body too large"}` |
