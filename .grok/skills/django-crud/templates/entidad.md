# API <Entidad> (módulo `<modulo>`): guía para frontend

- **Base URL:** `http://localhost:8000/api/<entidad>/` (todas las rutas **terminan en `/`**; sin barra se recibe 301)
- **Formato:** JSON (`Content-Type: application/json`), fechas ISO 8601 en UTC (`2026-12-10T21:47:22.742120Z`), ids UUID v7.
- **Autenticación:** no requerida actualmente.

## Modelo `<Entidad>`

| Campo | Tipo | Lectura | Escritura | Reglas |
|---|---|---|---|---|
| `id` | uuid | sí | no | generado por el servidor |
| `<campo_obligatorio>` | string | sí | **obligatorio** | 1–`<max>` caracteres, sin NUL |
| `<campo_opcional>` | string \| null | sí | opcional | máx. `<max>`, sin NUL |
| `<campo_enum>` | `<val1>` \| `<val2>` | sí | opcional | por defecto `<default>` |
| `is_active` | boolean | sí | no | `false` = borrado lógico |
| `created_at` | datetime | sí | no | |
| `updated_at` | datetime | sí | no | |
| `deleted_at` | datetime \| null | sí | no | fecha del borrado lógico |

Los campos no listados en el body dan error 400 (`{"id": ["Unknown field."]}`).

## Endpoints

| Acción | Método y ruta | Body | Éxito |
|---|---|---|---|
| Listar | `GET /api/<entidad>/` | — | 200 paginado |
| Detalle | `GET /api/<entidad>/{id}/` | — | 200 |
| Crear | `POST /api/<entidad>/create/` | `<campos_create>` | 201 |
| Actualizar (parcial o completo) | `PATCH /api/<entidad>/{id}/update/` | cualquier subconjunto de `<campos_update>` | 200 |
| Borrar (lógico) | `PATCH /api/<entidad>/{id}/delete/` | — | 200 (objeto con `is_active=false`) |
| Restaurar | `PATCH /api/<entidad>/{id}/restore/` | — | 200 (objeto con `is_active=true`) |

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
`GET /api/<entidad>/{id}/` devuelve el objeto si está activo. `GET /api/<entidad>/{id}/?is_active=false` lo devuelve si está borrado. El único parámetro permitido es `is_active` (`true|false|1|0|yes|no`).

Solo existen estas 6 operaciones. Usa siempre `PATCH` para actualizar (parcial **o** completo), borrar y restaurar; no se debe usar `DELETE` ni `PUT`.

### Actualizar (parcial o completa)
- `PATCH /api/<entidad>/{id}/update/` es el método documentado para actualizar y se usa **tanto para actualizar un solo campo como para reemplazar todos**.
- El framework (DRF `UpdateAPIView`) también acepta `PUT` en la misma ruta; PUT no es el método documentado y el frontend no debe usarlo.
- `PATCH` con un subconjunto de campos cambia solo esos; los omitidos no cambian.
- `PATCH` con todos los campos reemplaza todos.
- `{}` devuelve el objeto sin cambios.
- `<campo_nullable>: null` lo vacía.
- `null` en un campo obligatorio da 400 `{"<campo>": ["This field may not be null."]}`.

### Borrar y restaurar
Respuesta 200 del borrado:
```json
{...}
```
Borrar algo ya borrado, restaurar algo activo o actualizar algo borrado devuelve 404 `{"detail": "No <Entidad> matches the given query."}`.

## Listado: filtros

Todos los parámetros son opcionales y combinables (AND). Repetir un parámetro, enviar uno desconocido o enviar NUL da 400.

| Parámetro | Ejemplo | Comportamiento |
|---|---|---|
| `id` | `id=<uuid>,<uuid>` | uno o varios UUID (IN) |
| `<enum>` | `<enum>=<val1>,<val2>` | uno o varios valores; valor inválido → 400 `{"<enum>": "Valor inválido. Opciones permitidas: ..."}` |
| `is_active` | `is_active=false` | `true` por defecto (solo activos) |
| `<string_fields>` | `<campo>=texto` | contiene, sin distinguir mayúsculas |
| `<campo>__contains` | `<campo>__contains=txt` | igual que el anterior |
| `<campo>__startswith` / `__endswith` | `<campo>__startswith=Txt` | empieza o termina por |
| `<campo>__exact` | `<campo>__exact=texto` | igual, sin distinguir mayúsculas |
| `created_at`, `updated_at`, `deleted_at` | `created_at=2026-12-10` | día completo (UTC); también `__date` |
| `<fecha>__range` | `created_at__range=2026-12-01,2026-12-31` | inclusivo |
| `<fecha>__gte/__lte/__gt/__lt/__from/__to` | `created_at__gte=2026-12-10T08:00:00Z` | fecha `AAAA-MM-DD` o fecha-hora ISO; fecha inválida → 400 `{"created_at": "Fecha inválida."}` |

`%` y `_` se buscan literalmente (no son comodines). Filtrar por `deleted_at*` sin `is_active` devuelve solo registros borrados.

## Búsqueda (`search`)
`search=texto` busca (OR):
- `<search_text_fields>` contienen el texto, sin distinguir mayúsculas;
- `<search_exact_fields>` coinciden exactamente (insensible a mayúsculas) si el texto es uno de los valores permitidos;
- `id` es igual si el texto es un UUID.

Se combina con los filtros (AND).

## Ordenamiento (`ordering`)
- Campos permitidos: `<ordering_fields>`.
- `-` delante ordena descendente; varios separados por coma: `ordering=<campo1>,-<campo2>`.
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
| 404 | no existe, estado inválido o UUID mal formado | `{"detail": "No <Entidad> matches the given query."}` / `{"detail": "Not found."}` |
| 405 | método no permitido (p. ej. `DELETE` en `delete/`) | `{"detail": "Method \"DELETE\" not allowed."}` |
| 413 | body demasiado grande | `{"detail": "Request body too large."}` |
| 503 | BD saturada (reintentar tras `Retry-After`) | `{"detail": "Database service temporarily unavailable."}` |
| 500 | error inesperado | `{"detail": "Internal server error."}` |
