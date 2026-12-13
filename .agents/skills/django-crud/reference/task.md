# API Task (módulo `tsk`): guía para frontend

- **Base URL:** `http://localhost:3000/api/task` (rutas **sin barra final**; con barra se recibe 404)
- **Formato:** JSON, fechas ISO 8601 UTC con milisegundos (`2026-12-10T21:23:24.602Z`), ids UUID v7.
- **Autenticación:** Bearer JWT requerida (`tenant`, `admin`, `member`, `viewer`). Aislamiento automático por `tenant_id` (y `user_id` para `member`).
- **Swagger:** `GET /docs`.

## Modelo `Task`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `tenant_id` | uuid | sí | opcional (`tenant`) | FK → `tnt_tenant.id`, inyectado desde el contexto |
| `user_id` | uuid \| null | sí | opcional | FK → `usr_user.id`, responsable asignado |
| `title` | string | sí | **obligatorio** al crear | 1–200, se recortan espacios, sin NUL |
| `description` | string \| null | sí | opcional | máx. 2000, sin NUL |
| `status` | `red` \| `yellow` \| `green` | sí | opcional | por defecto `yellow` |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | |

Propiedades extra en el body → 400 `["property id should not exist"]`.

## Endpoints (solo estas 6 operaciones)

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/task` | — | 200 paginado |
| Detalle | `GET /api/task/{id}` | — | 200 |
| Crear | `POST /api/task/create` | `title`, `description?`, `status?` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/task/{id}/update` | cualquier subconjunto de `title`, `description`, `status`, o todos | 200 |
| Borrar (lógico) | `PATCH /api/task/{id}/delete` | — | 200 (`is_active=false`) |
| Restaurar | `PATCH /api/task/{id}/restore` | — | 200 (`is_active=true`) |

### Crear
```http
POST /api/task/create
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
  "created_at": "2026-12-10T21:23:24.602Z",
  "updated_at": "2026-12-10T21:23:24.602Z",
  "deleted_at": null
}
```

### Detalle
`GET /api/task/{id}` devuelve el registro si está activo; `?is_active=false` lo devuelve si está borrado. Cualquier otro parámetro da 400. Un UUID inválido da 400 `"Validation failed (uuid is expected)"`.

### Actualizar (parcial o completa)
- `PATCH /api/task/{id}/update` se usa **tanto para actualizar un solo campo como para reemplazar todos**. No existe `PUT`: `PUT /api/task/{id}/update` devuelve 404.
- Con un subconjunto de campos cambia solo esos y deja el resto. Con todos los campos reemplaza todos.
- `{"description": null}` lo borra.
- `{}` devuelve el objeto sin cambios.
- `{"title": null}` → 400 (`title must be a string`…).

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{
  "id": "01950000-0000-7000-8000-000000000001",
  "title": "Revisar arquitectura",
  "description": "Detalle opcional",
  "status": "yellow",
  "is_active": false,
  "created_at": "2026-12-10T21:23:24.602Z",
  "updated_at": "2026-12-10T21:24:00.000Z",
  "deleted_at": "2026-12-10T21:24:00.000Z"
}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404:
```json
{"statusCode": 404, "message": "Task not found", "path": "/api/task/<id>/delete", "timestamp": "2026-12-10T21:23:24.692Z"}
```

## Listado: filtros (combinables con AND)

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` o `id=a&id=b` | uno o varios |
| `status` | `status=red,yellow` | inválido → 400 `"status: invalid value (foo)"` |
| `is_active` | `is_active=false` | por defecto solo activos |
| `title`, `description` | `title=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` / `__icontains` / `__startswith` / `__endswith` | `title__startswith=Rev` | sin distinguir mayúsculas |
| `<campo>__exact` | `title__exact=Revisar` | igualdad sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` (y `__date`) | `created_at=2026-12-10` | día completo UTC; fecha inexistente → 400 `"created_at: invalid calendar date"` |
| `<fecha>__range` | `deleted_at__range=2026-01-01,2026-12-31&is_active=false` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | |

- `%` y `_` se buscan literalmente.
- Repetir un parámetro da 400, salvo `id`.
- Un parámetro desconocido da 400 `"Unknown query parameter: foo"`.
- **Para ver registros borrados filtrando por `deleted_at*`, envía también `is_active=false`.** Si no, el resultado sale vacío.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `title`, `description` contienen el texto, sin distinguir mayúsculas;
- `status` coincide exactamente (`red`, `yellow` o `green`, sensible a mayúsculas);
- `id` es igual si el texto es un UUID.

## Ordenamiento (`ordering`)
- Campos: `id`, `title`, `description`, `status`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
- `-` para descendente; varios separados por coma.
- Por defecto: `-created_at`.
- Campo inválido → 400 `"ordering: invalid field 'nonexistent'"`.

## Paginación
- `page` (1 por defecto, máx. 1.000.000) y `size` (10 por defecto, **1–1000**; `size=1001` → 400 `["size must not be greater than 1000"]`).
- `size=0` devuelve **todos** los registros (`page=1, size=0, next=null, previous=null, first=1, last=1`).
- `next` y `previous` son números de página.

```json
{"count": 1, "page": 1, "size": 10, "next": null, "previous": null, "first": 1, "last": 1, "results": [{...}]}
```

## Errores
Todos los errores tienen el formato `{"statusCode": <n>, "message": "<texto>" | ["<texto>", ...], "path": "<url>", "timestamp": "<iso>"}`.

| Código | Cuándo |
|---|---|
| 400 | validación de body o query, UUID inválido |
| 404 | no existe, transición inválida o ruta inexistente (incluye `PUT`/`DELETE`) |
| 413 | body > 1 MiB (`"Request body is too large"`) |
| 500 | error inesperado (`"Internal server error"`) |
