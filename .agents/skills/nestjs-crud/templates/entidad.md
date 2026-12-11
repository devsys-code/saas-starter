# API <Entidad> (módulo `<modulo>`): guía para frontend

- **Base URL:** `http://localhost:3000/api/<entidad>` (rutas **sin barra final**; con barra se recibe 404)
- **Formato:** JSON, fechas ISO 8601 UTC con milisegundos (`2026-12-10T21:23:24.602Z`), ids UUID v7.
- **Autenticación:** no requerida actualmente.
- **Swagger:** `GET /docs`.

## Modelo `<Entidad>`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `<campo_obligatorio>` | string | sí | **obligatorio** al crear | 1–`<max>`, se recortan espacios, sin NUL |
| `<campo_opcional>` | string \| null | sí | opcional | máx. `<max>`, sin NUL |
| `<campo_enum>` | `<val1>` \| `<val2>` | sí | opcional | por defecto `<default>` |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | |

Propiedades extra en el body → 400 `["property id should not exist"]`.

## Endpoints (solo estas 6 operaciones)

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/<entidad>` | — | 200 paginado |
| Detalle | `GET /api/<entidad>/{id}` | — | 200 |
| Crear | `POST /api/<entidad>/create` | `<campos_create>` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/<entidad>/{id}/update` | cualquier subconjunto de `<campos_update>`, o todos | 200 |
| Borrar (lógico) | `PATCH /api/<entidad>/{id}/delete` | — | 200 (`is_active=false`) |
| Restaurar | `PATCH /api/<entidad>/{id}/restore` | — | 200 (`is_active=true`) |

### Crear
```http
POST /api/<entidad>/create
{...}
```
Respuesta 201:
```json
{...}
```

### Detalle
`GET /api/<entidad>/{id}` devuelve el registro si está activo; `?is_active=false` lo devuelve si está borrado. Cualquier otro parámetro da 400. Un UUID inválido da 400 `"Validation failed (uuid is expected)"`.

### Actualizar (parcial o completa)
- `PATCH /api/<entidad>/{id}/update` se usa **tanto para actualizar un solo campo como para reemplazar todos**. No existe `PUT`: `PUT /update` devuelve 404.
- Con un subconjunto de campos cambia solo esos y deja el resto. Con todos los campos reemplaza todos.
- `{"<campo_nullable>": null}` lo borra.
- `{}` devuelve el objeto sin cambios.
- `{"<campo_obligatorio>": null}` → 400 (`<campo> must be a string`…).

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{...}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404:
```json
{"statusCode": 404, "message": "<Entidad> not found", "path": "/api/<entidad>/<id>/delete", "timestamp": "2026-12-10T21:23:24.692Z"}
```

## Listado: filtros (combinables con AND)

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` o `id=a&id=b` | uno o varios |
| `<enum>` | `<enum>=<val1>,<val2>` | inválido → 400 `"<enum>: invalid value (<val>)"` |
| `is_active` | `is_active=false` | por defecto solo activos |
| `<string_fields>` | `<campo>=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` / `__icontains` / `__startswith` / `__endswith` | `<campo>__startswith=Txt` | sin distinguir mayúsculas |
| `<campo>__exact` | `<campo>__exact=texto` | igualdad sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` (y `__date`) | `created_at=2026-12-10` | día completo UTC; fecha inexistente → 400 `"created_at: invalid calendar date"` |
| `<fecha>__range` | `deleted_at__range=2026-01-01,2026-12-31&is_active=false` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | |

- `%` y `_` se buscan literalmente.
- Repetir un parámetro da 400, salvo `id`.
- Un parámetro desconocido da 400 `"Unknown query parameter: foo"`.
- **Para ver registros borrados filtrando por `deleted_at*`, envía también `is_active=false`.** Si no, el resultado sale vacío.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `<searchTextFields>` contienen el texto, sin distinguir mayúsculas;
- `<searchEnumFields>` coinciden exactamente (sensible a mayúsculas);
- `id` es igual si el texto es un UUID.

## Ordenamiento (`ordering`)
- Campos: `<orderingFields>`.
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
| 400 | validación de body o query, UUID inválido, referencia de relación inválida (P2003) |
| 404 | no existe, transición inválida o ruta inexistente (incluye PUT/DELETE) |
| 409 | valor único duplicado (`"Record already exists with duplicate value in: <campo>"`) |
| 413 | body > 1 MiB (`"Request body is too large"`) |
| 500 | error inesperado (`"Internal server error"`) |
