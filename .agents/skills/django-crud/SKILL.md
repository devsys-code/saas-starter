---
name: django-crud
description: Genera o amplía un CRUD (modelo, migración, serializer, filtro, vistas, URLs, registro, tests y documentación para frontend) en bck-dj siguiendo exactamente el patrón de `mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad, un módulo o un submódulo nuevo en el backend Django.
---

# Skill `django-crud` (`bck-dj`)

Genera un CRUD completo en `bck-dj/` copiando 1:1 el patrón real de `mod/tsk/tsk` (`Task`).

## Reglas de diseño

- **Fuente de verdad: el código real de `bck-dj`.** Antes de generar, relee los archivos reales en `bck-dj/mod/tsk/tsk/` y compáralos con `reference/task/`. Si difieren, manda el repo y debes avisarlo.
- **Documentación viva de entidades (`<entidad>.md`):** Cada vez que esta skill cree, modifique o mencione una entidad (por ejemplo `task`, `tenant`, `user`, `person`), compara el esquema/tabla actual contra `.agents/skills/django-crud/reference/<entidad>.md`. Si hay campos, relaciones, índices o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.
- **No inventes archivos que no existan en la referencia.** `Task` no tiene `admin.py`, `services.py`, `selectors.py`, `permissions.py`, ViewSet/Router de DRF ni `django-filter`. La única excepción nueva es `docs/<modulo>/<entidad>.md`.
- **Estilo idéntico a `Task`:**
  - Indentación de **2 espacios** en todo el código Python, incluidas las migraciones (Django genera `0001` con 4 espacios; reindentar a 2).
  - Comillas simples.
  - Imports absolutos desde `mod.<mod>.<sub>...` y `utl...` en el mismo orden que `Task`.
  - Mismas clases base (`utl.models.BaseModel`, `utl.serializers.BaseSerializer`, `utl.filter.BaseFilter`, `utl.views.Base*View`, `@ordering_schema`).
  - Nombres de URL en camelCase (`list<Entidad>`, `create<Entidad>`, `detail<Entidad>`, `update<Entidad>`, `delete<Entidad>`, `restore<Entidad>`).
  - Tuplas de campos en el filtro y classmethods `as_list`..`as_restore` en el serializer.
- **Copia, luego reemplaza.** Copia cada archivo de `reference/task/` (o `bck-dj/mod/tsk/tsk/`) y reemplaza nombres, campos y relaciones.
- **Exactamente 6 operaciones por entidad:**

| Operación | Método y ruta | Vista | Nombre de URL |
|---|---|---|---|
| list | `GET <entidad>/` | `List<Entidad>View` | `list<Entidad>` |
| detail | `GET <entidad>/<id>/` | `Detail<Entidad>View` | `detail<Entidad>` |
| create | `POST <entidad>/create/` | `Create<Entidad>View` | `create<Entidad>` |
| update | `PATCH <entidad>/<id>/update/` | `Update<Entidad>View` | `update<Entidad>` |
| delete | `PATCH <entidad>/<id>/delete/` | `Delete<Entidad>View` | `delete<Entidad>` |
| restore | `PATCH <entidad>/<id>/restore/` | `Restore<Entidad>View` | `restore<Entidad>` |

- `PATCH …/update/` es el método documentado y cubre tanto actualización parcial como completa.
- `Update<Entidad>View` hereda `BaseUpdate` (`UpdateAPIView` de DRF) tal como `Task`, sin añadir `http_method_names` (acepta PATCH y PUT por diseño de DRF, aunque PUT no se documenta).
- `Delete<Entidad>View` hereda `BaseDelete` (que solo permite `['patch', 'options', 'head']`, respondiendo 405 a `DELETE`). En la entidad nueva puedes copiar `DeleteTaskView` tal cual o declarar explícitamente `http_method_names = ['patch', 'options', 'head']`.

---

## 1. Parámetros de entrada y nombres derivados

Antes de escribir código, deduce o pide estos parámetros y muestra la tabla resuelta al usuario:

| Parámetro | Descripción | Ejemplo (`Task`) | Ejemplo nuevo |
|---|---|---|---|
| `modulo` | Código de 3 letras (`mod/<modulo>/`) | `tsk` | `usr` |
| `submodulo` | Código de 3 letras de la app (`mod/<modulo>/<submodulo>/`) | `tsk` | `per`, `usu` |
| `Entidad` | Modelo en PascalCase | `Task` | `Persona`, `Usuario` |
| `entidad` | Minúsculas (ruta URL y `.md`) | `task` | `persona`, `usuario` |
| `tabla` | `db_table = '<modulo>_<entidad>'` | `tsk_task` | `usr_persona`, `usr_usuario` |
| `campos` | Nombre, tipo Django, `max_length`, `null/blank`, `default`, `choices`, `unique`, índice | `title`, `description`, `status` | `nombre`, `apellido`, ... |
| `relaciones` | 1:1, 1:N o N:M: destino, `on_delete`, obligatoriedad, `<rel>_id` | (ninguna) | `Usuario.persona` 1:1 → `Persona` |
| `busqueda` | Campos de texto para `search` (cada uno con `GinIndex` trigram) | `title`, `description` | `nombre`, `apellido`, `documento` |

Nombres derivados:
- AppConfig: `<Submodulo>Config`, `name = 'mod.<modulo>.<submodulo>'`, `label = '<submodulo>'`.
- Clases: `<Entidad>Filter`, `<Entidad>Serializer`, `List/Detail/Create/Update/Delete/Restore<Entidad>View`.
- Choices: `<CAMPO>_CHOICES = [('codigo', 'Etiqueta'), ...]`.
- Índices (máximo **30 caracteres**, límite `models.E034` de Django; abreviar nombre de campo si excede, p. ej. `description` → `desc`):
  - `ix_<tabla>_created_at_desc`
  - `ix_<tabla>_active_created`
  - `ix_<tabla>_<campo>_trgm` (uno por cada campo de `busqueda`)

### Supuestos y convenciones a confirmar con el usuario
1. Código del submódulo (p. ej. `usu` para `Usuario`).
2. `label` de la `AppConfig` igual al código del submódulo (`per`, `usu`) para evitar colisiones dentro del mismo módulo.
3. Rutas sin prefijo de módulo (`/api/<entidad>/`), igual que `/api/task/`.
4. Convenciones de **relaciones** (sección 3) si la entidad tiene FKs o M2M (no existe ejemplo en `Task`).
5. Ubicación y formato de `docs/<modulo>/<entidad>.md`.
6. `TrigramExtension()` como primera operación de `0001_initial.py`.
7. Actualización de `LIST_PATHS` en `mod/tsk/tsk/tests.py` (`test_ordering_validation_and_behavior`) al añadir un listado nuevo.

---

## 2. Procedimiento paso a paso

1. **Releer `bck-dj/mod/tsk/tsk/`** (`apps.py`, `models.py`, `filter.py`, `serializers.py`, `views.py`, `urls.py`, `tests.py`) y verificar que coinciden con `reference/task/`.
2. **Crear estructura de paquetes:**
   - `mod/<modulo>/__init__.py` (vacío, si el módulo es nuevo).
   - `mod/<modulo>/<submodulo>/__init__.py` (vacío).
   - `mod/<modulo>/<submodulo>/migrations/__init__.py` (vacío).
3. **Crear `apps.py`** copiando `reference/task/apps.py`:
   - Renombrar `TskConfig` → `<Submodulo>Config`, `name = 'mod.<modulo>.<submodulo>'`, `label = '<submodulo>'`.
4. **Crear `models.py`** copiando `reference/task/models.py`:
   - Heredar `BaseModel`.
   - Definir `<CAMPO>_CHOICES` si hay campos con opciones (`CharField(..., choices=..., default=..., db_index=True)`).
   - Definir `Meta` con `db_table = '<modulo>_<entidad>'`, `ordering = ['-created_at']` y `indexes`:
     - `models.Index(fields=['-created_at'], name='ix_<tabla>_created_at_desc')`
     - `models.Index(fields=['is_active', '-created_at'], name='ix_<tabla>_active_created')`
     - `GinIndex(fields=['<campo>'], name='ix_<tabla>_<campo>_trgm', opclasses=['gin_trgm_ops'])` por cada campo en `busqueda` (respetando ≤ 30 chars).
   - Definir `__str__(self) -> str`.
5. **Registrar la app en `cnf/settings.py`:**
   - Añadir `'mod.<modulo>.<submodulo>',` al final de `INSTALLED_APPS`.
6. **Crear y ajustar la migración inicial:**
   - Ejecutar `.\env\Scripts\python.exe manage.py makemigrations <submodulo>`.
   - Abrir `mod/<modulo>/<submodulo>/migrations/0001_initial.py`.
   - Importar `from django.contrib.postgres.operations import TrigramExtension` y añadir `TrigramExtension(),` como **primera operación** de `operations`.
   - Reindentar todo el archivo a **2 espacios**.
   - Verificar con `.\env\Scripts\python.exe manage.py makemigrations --check --dry-run` ("No changes detected").
7. **Crear `filter.py`** copiando `reference/task/filter.py`:
   - Configurar `string_fields`, `exact_fields`, `choice_fields`, `bool_fields`, `number_fields`, `date_fields`, `uuid_fields`, `search_text_fields`, `search_exact_fields`, `search_uuid_fields`, `ordering_fields` (todos los campos exponibles para ordenar) y `default_ordering = '-created_at'`.
8. **Crear `serializers.py`** copiando `reference/task/serializers.py`:
   - Definir `action_fields` para `'list'`, `'detail'`, `'create'`, `'update'`, `'delete': []`, `'restore': []`.
   - En `Meta`, definir `model`, `fields` (los de `list`/`detail`) y `extra_kwargs` (p. ej. `max_length` en `TextField`).
   - Conservar los 6 `@classmethod` `as_list`..`as_restore`.
9. **Crear `views.py`** copiando `reference/task/views.py`:
   - `@ordering_schema` solo en `List<Entidad>View`.
   - Mantener `queryset`, `serializer_class`, `filter_class` y `response_serializer_class`.
10. **Crear `urls.py`** copiando `reference/task/urls.py`:
    - Las 6 rutas con barra final (`<entidad>/`, `<entidad>/create/`, `<entidad>/<str:id>/`, `<entidad>/<str:id>/update/`, `<entidad>/<str:id>/delete/`, `<entidad>/<str:id>/restore/`) y nombres camelCase.
11. **Registrar rutas en `cnf/urls.py`:**
    - Añadir `path('api/', include('mod.<modulo>.<submodulo>.urls')),` en `urlpatterns`.
12. **Crear `tests.py`** copiando `reference/task/tests.py`:
    - Adaptar `@override_settings(SECURE_SSL_REDIRECT=False)` y todos los tests a la nueva entidad (404 JSON, docs protegidas, escape `%`/`_`, PUT defaults si aplica, PATCH parcial y completo, `max_length`, límites de `size` y `size=0`, `deleted_at`, 503, detalle `is_active`, ordering + OpenAPI, y `DELETE …/delete/` → 405 manteniendo fila activa).
    - Si hay relaciones, añadir tests de FK inexistente/inactiva/mal formada → 400, unicidad 1:1 → 400, lectura anidada y `assertNumQueries(2)` en el listado.
- **Composición entre módulos (DRY) y lectura aplanada:**
  - Si un módulo crea o actualiza otra entidad (ej. `per` gestionando `usr`, o `tnt` creando su `admin`), reutiliza el serializer del módulo propietario (`UserSerializer.as_create()` / `as_update()`) dentro de `transaction.atomic()` sin duplicar hashing ni validaciones de rol, y sin emitir `access_token` en el alta.
  - En módulos compuestos (`per`), expón los campos relacionados aplanados en el mismo nivel del serializer de `list`/`detail` con prefijo `<rel>_` (ej. `user_id`, `user_email`, `user_role`, `user_tenant_id`, `user_is_active`) usando `source='<rel>.<campo>'` y `select_related('<rel>')` para evitar N+1.
  - Si un módulo queda restringido a autogestión (ej. `usr` con solo `detail` y `update`), valida `str(instance.id) == str(ctx.user_id)` y expón únicamente esas vistas/URLs.
13. **Actualizar `mod/tsk/tsk/tests.py`:**
    - En `test_ordering_validation_and_behavior`, cambiar `if path == '/api/task/':` por un conjunto `if path in {'/api/task/', '/api/<entidad>/', ...}:` para incluir las nuevas rutas de listado; de lo contrario la suite de `Task` fallará. Avisar al usuario de este cambio.

---

## 3. Relaciones (convención a confirmar — sin ejemplo en `Task`)

`Task` no tiene relaciones. Si la entidad nueva tiene FKs o M2M, **confirma esta convención con el usuario** antes de aplicarla:

- **Borrado físico prohibido:** todas las FK usan `on_delete=models.PROTECT`.
- **Soft-delete del padre:** por defecto no se bloquea ni propaga (en lectura anidada se verá `<rel>.is_active=false`).
- **Escritura por `<rel>_id`:** en el serializer, usar `PrimaryKeyRelatedField(source='<rel>', queryset=<Padre>.objects.active(), pk_field=serializers.UUIDField(), ...)` y añadir `<rel>_id` a `create` y `update` en `action_fields`.
  - Para **1:1**, añadir `validators=[UniqueValidator(queryset=<Hijo>.objects.all(), message='...')]`.
  - Para **1:N**, omitir `UniqueValidator`.
- **Lectura anidada:** crear `<Padre>ResumenSerializer(ModelSerializer)` con `['id', <campos clave>, 'is_active']` y declararlo como `<rel> = <Padre>ResumenSerializer(read_only=True)` en `<Hijo>Serializer`.
- **Sin N+1 y filtros/orden por campo relacionado:**
  - En `List<Hijo>View`: `queryset = <Hijo>.objects.select_related('<rel>').annotate(<rel>_<campo>=F('<rel>__<campo>'))`.
  - En `Detail<Hijo>View`: `queryset = <Hijo>.objects.select_related('<rel>')`.
  - En `Update/Delete/Restore`: dejar `.objects.all()` para no bloquear el padre con `select_for_update()`.
  - En `<Hijo>Filter`: exponer `<rel>_id` en `uuid_fields` y `<rel>_<campo>` en `string_fields`, `search_text_fields` y `ordering_fields`.
- **N:M (no probado en auditoría):** `ManyToManyField(..., db_table='<modulo>_<entidad>_<rel>', blank=True)`, `<rel>_ids` en serializer, `prefetch_related` en List/Detail, y sobrescribir `update()` solo en `Update<Hijo>View` dentro de `transaction.atomic()` para aplicar `.set()` (ya que `BaseUpdate` no soporta M2M).

---

## 4. Reglas obligatorias de la auditoría

No sobrescribir ni romper el comportamiento heredado de `utl/`:
1. `size`: default 10, rango 1..1000 (`size=1001` → 400), `size=0` devuelve todos (`page=1, size=0, next=null, previous=null, first=1, last=1`). `page` 1..1.000.000.
2. `ordering`: inválido → 400 `{"ordering": "Campo de ordenamiento inválido: '<campo>'."}`; default `-created_at`.
3. Parámetros repetidos o desconocidos → 400. En detalle solo se admite `is_active`.
4. NUL (`\x00`) en query o body → 400. Campos desconocidos en body → 400 `"Unknown field."`.
5. Búsquedas `ilike_*` con escape de `%`, `_`, `\` (`ESCAPE '\'`). Nunca `icontains`/`istartswith` nativos.
6. Soft-delete: transiciones inválidas → 404; UUID mal formado → 404 `{"detail": "Not found."}`; `transaction.atomic()` + `select_for_update()`.
7. Visibilidad: listado solo activos por defecto; cualquier filtro `deleted_at*` sin `is_active` implica `is_active=false`.
8. Límites de texto (`max_length` en modelo y `extra_kwargs`) e infraestructura (`utl/exceptions.py`, pool, CORS, `DATA_UPLOAD_MAX_MEMORY_SIZE` con el valor por defecto de Django que dispara `RequestDataTooBig` → 413, trailing slash obligatorio).

---

## 5. Verificación al terminar

Ejecutar desde `bck-dj` (con `.\env\Scripts\python.exe`):
1. `.\env\Scripts\python.exe manage.py makemigrations --check --dry-run` → `No changes detected`.
2. `.\env\Scripts\python.exe manage.py migrate` y verificar índices GIN en PostgreSQL (`\d <tabla>`).
3. `.\env\Scripts\python.exe manage.py check` y `check --deploy`.
4. `.\env\Scripts\python.exe manage.py spectacular --validate --file NUL` (y comprobar que `ordering` y `size` aparecen solo en el listado).
5. `.\env\Scripts\python.exe manage.py test` (deben pasar todos los tests de `Task` y los nuevos).
6. Probar contra `runserver` (`SECURE_SSL_REDIRECT=False` si `DEBUG=False`) con `curl` las 6 operaciones, filtros (`__exact/contains/startswith/endswith`, `id=a,b`, fechas, `deleted_at__gte`), `search` (`%`, `_`, UUID), `ordering`, paginación (`size=1000`, `1001`, `0`), validaciones de body y `DELETE …/delete/` → 405.
7. Repetir inventario con `rg -l -i "<entidad>|mod\.<modulo>\.<submodulo>" bck-dj --glob '!**/.venv*/**' --glob '!**/env/**' --glob '!**/__pycache__/**'` para confirmar que no falta nada.

---

## 6. Documentación para frontend

Como último paso, tras verificar con `curl`, crear `bck-dj/docs/<modulo>/<entidad>.md` usando `templates/entidad.md` con campos, límites, filtros, respuestas reales y sección "Relaciones" si aplica, y sincronizar `.agents/skills/django-crud/reference/<entidad>.md`. Indicar explícitamente que `PATCH /api/<entidad>/{id}/update/` cubre actualización parcial y completa y que no se debe usar `DELETE` ni `PUT`.
