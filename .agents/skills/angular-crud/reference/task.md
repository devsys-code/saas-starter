# API Task (módulo `tsk`): guía para frontend

- **Base URL:** `http://localhost:8000/api/task/` (todas las rutas **terminan en `/`**; sin barra se recibe 301)
- **Formato:** JSON (`Content-Type: application/json`), fechas ISO 8601 en UTC (`2026-12-10T21:47:22.742120Z`), ids UUID v7.
- **Autenticación:** no requerida actualmente.

## Modelo `Task`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `title` | string | sí | **obligatorio** | 1–200 caracteres, sin NUL |
| `description` | string \| null | sí | opcional | máx. 2000, sin NUL |
| `status` | `red` \| `yellow` \| `green` | sí | opcional | por defecto `yellow` |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at`, `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | fecha del borrado lógico |

Los campos no listados en el body dan error 400 (`{"id": ["Unknown field."]}`).

## Endpoints

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/task/` | — | 200 paginado |
| Detalle | `GET /api/task/{id}/` | — | 200 |
| Crear | `POST /api/task/create/` | `title`, `description?`, `status?` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/task/{id}/update/` | cualquier subconjunto de `title`, `description`, `status` | 200 |
| Borrar (lógico) | `PATCH /api/task/{id}/delete/` | — | 200 (objeto con `is_active=false`) |
| Restaurar | `PATCH /api/task/{id}/restore/` | — | 200 (objeto con `is_active=true`) |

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
  "created_at": "2026-12-10T21:47:22.742120Z",
  "updated_at": "2026-12-10T21:47:22.742120Z",
  "deleted_at": null
}
```

### Detalle
`GET /api/task/{id}/` devuelve el objeto si está activo. `GET /api/task/{id}/?is_active=false` lo devuelve si está borrado. El único parámetro permitido es `is_active` (`true|false|1|0|yes|no`).

Solo existen estas 6 operaciones. Usa siempre `PATCH` para actualizar (parcial **o** completo), borrar y restaurar; no se debe usar `DELETE` ni `PUT`.

### Actualizar (parcial o completa)
- `PATCH /api/task/{id}/update/` es el método documentado para actualizar y se usa **tanto para actualizar un solo campo como para reemplazar todos**.
- El framework (DRF `UpdateAPIView`) también acepta `PUT` en la misma ruta; `PUT` no es el método documentado y el frontend no debe usarlo.
- `PATCH` con un subconjunto de campos cambia solo esos; los omitidos no cambian.
- `PATCH` con todos los campos reemplaza todos.
- `{}` devuelve el objeto sin cambios.
- `description: null` lo vacía.
- `null` en un campo obligatorio (`title`, `status`) da 400 `{"title": ["This field may not be null."]}`.

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{
  "id": "01950000-0000-7000-8000-000000000001",
  "title": "Revisar arquitectura",
  "description": "Detalle opcional",
  "status": "yellow",
  "is_active": false,
  "created_at": "2026-12-10T21:47:22.742120Z",
  "updated_at": "2026-12-10T21:48:00.000000Z",
  "deleted_at": "2026-12-10T21:48:00.000000Z"
}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404 `{"detail": "No Task matches the given query."}`.

## Listado: filtros

Todos los parámetros son opcionales y combinables (AND). Repetir un parámetro, enviar uno desconocido o enviar NUL da 400.

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` | uno o varios UUID (IN) |
| `status` | `status=red,yellow` | uno o varios valores; valor inválido → 400 `{"status": "Valor inválido. Opciones permitidas: ..."}` |
| `is_active` | `is_active=false` | `true` por defecto (solo activos) |
| `title`, `description` | `title=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` | `title__contains=txt` | igual que el anterior |
| `<campo>__startswith` / `__endswith` | `title__startswith=Rev` | empieza o termina por |
| `<campo>__exact` | `title__exact=Revisar` | igual, sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` | `created_at=2026-12-10` | día completo (UTC); también `__date` |
| `<fecha>__range` | `created_at__range=2026-12-01,2026-12-31` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | fecha `AAAA-MM-DD` o fecha-hora ISO; fecha inválida → 400 `{"created_at": "Fecha inválida."}` |

`%` y `_` se buscan literalmente (no son comodines). Filtrar por `deleted_at*` sin `is_active` devuelve solo registros borrados.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `title`, `description` contienen el texto, sin distinguir mayúsculas;
- `status` coincide exactamente (insensible a mayúsculas) si el texto es uno de los valores permitidos (`red`, `yellow`, `green`);
- `id` es igual si el texto es un UUID.

Se combina con los filtros (AND).

## Ordenamiento (`ordering`)
- Campos permitidos: `id`, `title`, `description`, `status`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
- `-` delante ordena descendente; varios separados por coma: `ordering=status,-created_at`.
- Por defecto (y con `ordering=` vacío): `-created_at`.
- Campo inválido → 400 `{"ordering": "Campo de ordenamiento inválido: 'nonexistent'."}`.

## Paginación
- `page` (por defecto 1, mínimo 1, máximo 1.000.000) y `size` (por defecto 10, **1–1000**; `size=1001` → 400 `{"size": "El tamaño de página no puede ser mayor que 1000."}`).
- `size=0` devuelve **todos** los registros filtrados en una sola respuesta (`page=1, size=0, next=null, previous=null, first=1, last=1`). Úsalo solo para exportaciones.
- `next` y `previous` son **números de página**, no URLs.

```json
{"count": 1, "page": 1, "size": 10, "next": null, "previous": null, "first": 1, "last": 1, "results": [{...}]}
```

## Errores

| Código | Cuándo | Cuerpo |
|---|---|---|
| 400 | validación de body o query | `{"campo": ["mensaje"]}` o `{"campo": "mensaje"}` |
| 404 | no existe, estado inválido o UUID mal formado | `{"detail": "No Task matches the given query."}` / `{"detail": "Not found."}` |
| 405 | método no permitido (p. ej. `DELETE` en `delete/`) | `{"detail": "Method \"DELETE\" not allowed."}` |
| 413 | body demasiado grande | `{"detail": "Request body too large."}` |
| 503 | BD saturada (reintentar tras `Retry-After`) | `{"detail": "Database service temporarily unavailable."}` |
| 500 | error inesperado | `{"detail": "Internal server error."}` |
