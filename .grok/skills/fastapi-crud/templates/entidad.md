# API <Entidad> (módulo `<modulo>`): guía para frontend

- **Base URL:** `http://localhost:8000/api/<entidad>/` (las rutas **terminan en `/`**; sin barra se recibe 307)
- **Formato:** JSON, fechas ISO 8601 UTC (`2026-12-10T21:47:32.993778Z`), ids UUID v7.
- **Autenticación:** no requerida actualmente.
- **Swagger:** `GET /docs`, esquema en `GET /openapi.json`.

## Modelo `<Entidad>`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `<campo_obligatorio>` | string | sí | **obligatorio** al crear | 1–`<max>`, se recortan espacios, sin NUL, no admite `null` |
| `<campo_opcional>` | string \| null | sí | opcional | máx. `<max>`, sin NUL |
| `<campo_enum>` | `<val1>` \| `<val2>` | sí | opcional | por defecto `<default>`, no admite `null` en PATCH |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | |

Campos extra en el body → 422 `extra_forbidden`.

## Endpoints (solo estas 6 operaciones)

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/<entidad>/` | — | 200 paginado |
| Detalle | `GET /api/<entidad>/{id}/` | — | 200 |
| Crear | `POST /api/<entidad>/create/` | `<campos_create>` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/<entidad>/{id}/update/` | cualquier subconjunto de `<campos_update>`, o todos | 200 |
| Borrar (lógico) | `PATCH /api/<entidad>/{id}/delete/` | — | 200 (`is_active=false`) |
| Restaurar | `PATCH /api/<entidad>/{id}/restore/` | — | 200 (`is_active=true`) |

### Crear
```http
POST /api/<entidad>/create/
{...}
```
Respuesta 201:
```json
{...}
```

### Detalle
`GET /api/<entidad>/{id}/` devuelve el registro si está activo; `?is_active=false` lo devuelve si está borrado. Un UUID mal formado da 422; uno inexistente, 404 `{"detail": "<Entidad> not found"}`.

### Actualizar (parcial o completa)
- `PATCH /api/<entidad>/{id}/update/` se usa **tanto para actualizar un solo campo como para reemplazar todos**. No existe `PUT` ni `DELETE`: `PUT /api/<entidad>/{id}/update/` devuelve 405.
- Con un subconjunto de campos cambia solo esos y deja el resto. Con todos los campos reemplaza todos.
- `{"<campo_nullable>": null}` lo borra.
- `{}` devuelve el objeto sin cambios.
- `{"<campo_obligatorio>": null}` → 422 `Field cannot be null`.

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{...}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404 `{"detail": "<Entidad> not found"}`.

## Listado: filtros (combinables con AND)

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` | uno o varios |
| `<enum>` | `<enum>=<val1>,<val2>` | inválido → 422 `{"detail": "<enum>: invalid value, expected one of [...]"}` |
| `is_active` | `is_active=false` | por defecto solo activos |
| `<string_fields>` | `<campo>=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` / `__startswith` / `__endswith` | `<campo>__startswith=Txt` | sin distinguir mayúsculas |
| `<campo>__exact` | `<campo>__exact=texto` | igualdad sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` (y `__date`) | `created_at=2026-12-10` | día completo UTC |
| `<fecha>__range` | `deleted_at__range=2026-01-01,2026-12-31` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | fecha inválida → 422 `{"detail": "created_at: invalid date"}` |

- `%` y `_` se buscan literalmente.
- Repetir un parámetro da 422 (`"<param>: repeated query parameter is not allowed"`).
- Un parámetro desconocido da 422 (`"<param>: unknown query parameter"`).
- Filtrar por `deleted_at*` sin `is_active` devuelve solo borrados.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `<search_text_fields>` contienen el texto, sin distinguir mayúsculas;
- `<search_exact_fields>` coinciden exactamente (sensible a mayúsculas);
- `id` es igual si el texto es un UUID.

## Ordenamiento (`ordering`)
- Campos: `<ordering_fields>`.
- `-` para descendente; varios separados por coma (`ordering=<campo1>,-<campo2>`).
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
| 404 | no existe o transición inválida | `{"detail": "<Entidad> not found"}` |
| 405 | método no permitido (PUT/DELETE) | `{"detail": "Method Not Allowed"}` |
| 413 | body > 1 MiB | `{"detail": "Request body too large"}` |
