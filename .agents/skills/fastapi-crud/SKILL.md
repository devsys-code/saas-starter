---
name: fastapi-crud
description: Genera o amplía un CRUD (modelo SQLAlchemy, migración Alembic, DTOs Pydantic, filtro, servicio, router, registro, tests y documentación para frontend) en bck-fa siguiendo exactamente el patrón de `mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad, un módulo o un submódulo nuevo en el backend FastAPI.
---

# Skill `fastapi-crud` (`bck-fa`)

Genera un CRUD completo en `bck-fa/` copiando 1:1 el patrón real de `mod/tsk/tsk` (`Task`).

## Reglas de diseño

- **Fuente de verdad: el código real de `bck-fa`.** Antes de generar, relee los archivos reales en `bck-fa/mod/tsk/tsk/` y compáralos con `reference/task/`. Si difieren, manda el repo y debes avisarlo.
- **Documentación viva de entidades (`<entidad>.md`):** Cada vez que esta skill cree, modifique o mencione una entidad (por ejemplo `task`, `tenant`, `user`, `person`), compara el esquema/tabla actual contra `.agents/skills/fastapi-crud/reference/<entidad>.md`. Si hay campos, relaciones, índices o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.
- **No inventes archivos que no existan en la referencia.** `Task` no tiene `schemas.py`, `crud.py` por entidad, `deps.py`, `exceptions.py` por módulo, repositorios, `async`/`await` ni `__init__` con exports. La única excepción nueva es `docs/<modulo>/<entidad>.md`.
- **Estilo idéntico a `Task`:**
  - Indentación de **2 espacios** en todo el código Python, incluida la migración Alembic (reindentar si Alembic genera 4).
  - Comillas simples.
  - Imports absolutos `mod.<mod>.<sub>...` y `utl...` en el mismo orden que `Task`.
  - `def` síncrono con `DbSession` y `ActiveQuery` de `utl/decorator.py`.
  - `NoNulStr`, `ConfigDict(str_strip_whitespace=True, extra='forbid')`.
  - Servicio singleton `<entidad>_service = <Entidad>Service()`.
  - Nombres de ruta camelCase en `name=`.
- **Copia, luego reemplaza.** Copia cada archivo de `reference/task/` (o `bck-fa/mod/tsk/tsk/`) y reemplaza nombres, campos y relaciones.
- **Exactamente 6 operaciones por entidad** (`Task` ya expone solo estas 6; `PUT` y `DELETE` dan 405):

| Operación | Método y ruta | Función router y `name=` | Método servicio |
|---|---|---|---|
| list | `GET /api/<entidad>/` | `list_<entidad>`, `name='list<Entidad>'` | `list_<entidad>` |
| detail | `GET /api/<entidad>/{item_id}/` | `detail_<entidad>`, `name='detail<Entidad>'` | `detail_<entidad>` |
| create | `POST /api/<entidad>/create/` | `create_<entidad>`, `name='create<Entidad>'` | `create_<entidad>` |
| update (parcial o completo) | `PATCH /api/<entidad>/{item_id}/update/` | `update_<entidad>`, `name='update<Entidad>'` | `update_<entidad>` |
| delete | `PATCH /api/<entidad>/{item_id}/delete/` | `delete_<entidad>`, `name='delete<Entidad>'` | `delete_<entidad>` |
| restore | `PATCH /api/<entidad>/{item_id}/restore/` | `restore_<entidad>`, `name='restore<Entidad>'` | `restore_<entidad>` |

---

## 1. Parámetros de entrada y nombres derivados

Antes de escribir código, deduce o pide estos parámetros y muestra la tabla resuelta al usuario:

| Parámetro | Descripción | Ejemplo (`Task`) | Ejemplo nuevo |
|---|---|---|---|
| `modulo` | Carpeta `mod/<modulo>/` (3 letras) | `tsk` | `usr` |
| `submodulo` | Carpeta `mod/<modulo>/<submodulo>/` (3 letras) | `tsk` | `per`, `usu` |
| `Entidad` | Clase SQLAlchemy y prefijo de DTOs | `Task` | `Persona`, `Usuario` |
| `entidad` | Ruta `/api/<entidad>`, funciones `*_<entidad>` y `.md` | `task` | `persona`, `usuario` |
| `tabla` | `__tablename__ = '<modulo>_<entidad>'` | `tsk_task` | `usr_persona`, `usr_usuario` |
| `campos` | Tipo SQLAlchemy, longitud, `nullable`, default, enum Pydantic, `unique`, índice | `title`, `description`, `status` | `nombre`, `apellido`, ... |
| `relaciones` | 1:1, 1:N o N:M | (ninguna) | `Usuario.persona_id` 1:1 → `Persona` |
| `busqueda` | Campos de texto para `search` (cada uno con índice GIN trigram) | `title`, `description` | `nombre`, `apellido`, `documento` |

Nombres derivados:
- DTOs: `<Entidad>Out`, `<Entidad>Create` y `<Entidad>Update` (no existe `<Entidad>PutUpdate`).
- Enum Pydantic: `<Entidad><Campo>(str, Enum)` (p. ej. `TaskStatus`). En BD la columna es `String(<n>)` con `index=True` (genera `ix_<tabla>_<campo>`), el enum vive en el DTO.
- `<Entidad>Filter`, `<Entidad>Service`, `<entidad>_service`.
- `router = APIRouter(prefix='/api/<entidad>', tags=['<Entidad>s'])`.
- Índices: `ix_<tabla>_created_at_desc`, `ix_<tabla>_active_created` e `ix_<tabla>_<campo>_trgm` (uno por cada campo de `busqueda`; abreviar nombres largos para mantener coherencia con `ix_tsk_task_desc_trgm`).

### Supuestos y convenciones a confirmar con el usuario
1. Código del submódulo (p. ej. `usu` para `Usuario`).
2. `tags=['<Entidad>s']` siguiendo `tags=['Tasks']`.
3. Convenciones de **relaciones** (sección 3) si la entidad tiene FKs o M2M (no hay ejemplo en `Task`).
4. Ubicación y formato de `docs/<modulo>/<entidad>.md`.
5. Una revisión Alembic por entidad con el formato idempotente de `Task`.

---

## 2. Procedimiento paso a paso

1. **Releer `bck-fa/mod/tsk/tsk/`** (`models.py`, `dto.py`, `filter.py`, `service.py`, `router.py`) y verificar que coinciden con `reference/task/`.
2. **Crear paquetes vacíos:**
   - `mod/<modulo>/__init__.py` (si el módulo es nuevo).
   - `mod/<modulo>/<submodulo>/__init__.py`.
3. **Crear `models.py`** copiando `reference/task/models.py`:
   - Heredar `(BaseMixin, Base)`.
   - Definir `__tablename__ = '<modulo>_<entidad>'` y `__table_args__` con:
     - `Index('ix_<tabla>_created_at_desc', text('created_at DESC'))`
     - `Index('ix_<tabla>_active_created', 'is_active', text('created_at DESC'))`
     - `Index('ix_<tabla>_<campo>_trgm', '<campo>', postgresql_using='gin', postgresql_ops={'<campo>': 'gin_trgm_ops'})` por cada campo en `busqueda`.
   - Declarar columnas `Mapped[...]` (con `index=True` en campos enum/estado).
4. **Registrar modelo en `alembic/env.py`:**
   - Añadir `import mod.<modulo>.<submodulo>.models  # noqa: F401`.
5. **Generar y adaptar la migración Alembic:**
   - Ejecutar `.\env\Scripts\alembic.exe revision --autogenerate -m "init_<modulo>_<entidad>"`.
   - Reescribir la migración siguiendo `reference/task/6e8e3a51b623_init_tsk_task.py`:
     - `op.execute('CREATE EXTENSION IF NOT EXISTS pg_trgm')`
     - `inspector.has_table('<tabla>')` y `inspector.get_indexes('<tabla>')` para creación idempotente
     - `downgrade()` simétrico
     - `down_revision` apuntando a la última revisión existente
     - Indentación de **2 espacios**.
   - Ejecutar `.\env\Scripts\alembic.exe upgrade head` y `.\env\Scripts\alembic.exe check` ("No new upgrade operations detected").
6. **Crear `dto.py`** copiando `reference/task/dto.py`:
   - Mantener `_reject_nul`, `NoNulStr`.
   - Definir `<Entidad><Campo>(str, Enum)` si aplica.
   - Definir `<Entidad>Out` (`from_attributes=True`), `<Entidad>Create` y `<Entidad>Update` (`str_strip_whitespace=True, extra='forbid'`, y `@field_validator(..., mode='before') reject_explicit_null` para campos obligatorios/no nulos).
7. **Crear `filter.py`** copiando `reference/task/filter.py`:
   - Configurar `model`, `string_fields`, `enum_fields`, `bool_fields`, `number_fields`, `date_fields`, `uuid_fields`, `search_text_fields`, `search_exact_fields`, `search_uuid_fields`, `ordering_fields` y `default_ordering = '-created_at'`.
8. **Crear `service.py`** copiando `reference/task/service.py`:
   - `<Entidad>Service(BaseService)` con `list_<entidad>`, `detail_<entidad>`, `create_<entidad>`, `update_<entidad>`, `delete_<entidad>`, `restore_<entidad>`.
   - Instanciar `<entidad>_service = <Entidad>Service()`.
9. **Crear `router.py`** copiando `reference/task/router.py`:
   - `APIRouter(prefix='/api/<entidad>', tags=['<Entidad>s'])`.
   - Las 6 rutas exactas (todas con barra final).
   - Mantener la descripción del parámetro `ordering` sincronizada con `ordering_fields` de `<Entidad>Filter`.
10. **Registrar router en `cnf/app.py`:**
    - Importar `from mod.<modulo>.<submodulo>.router import router as <entidad>_router` y llamar a `app.include_router(<entidad>_router)`.
11. **Crear `tests/test_<modulo>_<entidad>.py`** copiando `reference/task/test_api_fixes.py` (en `Task` el archivo de referencia se llama `tests/test_api_fixes.py`):
    - Usar `unittest.TestCase` con `TestClient(app)` y limpieza de filas en `finally`. No usar `pytest`.
    - Probar límite de body (Content-Length y chunked → 413), PATCH parcial y completo, `null` explícito → 422, PUT y DELETE → 405, soft-delete y restore, `/openapi.json` (solo 6 `operationId` en el tag), validación de params/ordering, `size=1000/1001/0`, y `deleted_at` sin `is_active`.

---

## 3. Relaciones (convención a confirmar — sin ejemplo en `Task`)

`Task` no tiene relaciones. Si la entidad nueva tiene FKs o M2M, **confirma esta convención con el usuario**:

- **FK:** `ForeignKey('<tabla_padre>.id', ondelete='RESTRICT')` (nunca `CASCADE`).
- **Soft-delete del padre:** por defecto no se bloquea ni propaga; el hijo muestra `<rel>.is_active=false`.
- **Escritura:** `<rel>_id: uuid.UUID` en `Create` y opcional (rechazando `null`) en `Update`. En `<Entidad>Service`, validar que exista y esté activo (y en 1:1 que no esté asignado), lanzando `HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='<rel>_id: ...')`.
- **Lectura anidada y sin N+1:** en el modelo, `relationship(lazy='joined', innerjoin=True)` (para N:M, `lazy='selectin'`). En `Out`, declarar `<rel>_id` y `<rel>: <Padre>ResumenOut`.
- **Composición entre módulos (DRY) y lectura aplanada:**
  - Si un módulo crea o actualiza otra entidad (ej. `per` gestionando `usr`, o `tnt` creando su `admin`), reutiliza los métodos/DTOs del servicio propietario (`create_*_record`, `update_*_record`, `validate_*_delete`) en la misma sesión transaccional sin duplicar hashing ni validaciones de rol, y sin emitir `access_token` en el alta.
  - En módulos compuestos (`per`), expón los campos relacionados aplanados en el mismo nivel del DTO `*Out` con prefijo `<rel>_` (ej. `user_id`, `user_email`, `user_role`, `user_tenant_id`, `user_is_active`) mediante `@property` en el modelo y `lazy='joined'` para evitar N+1.
  - Si un módulo queda restringido a autogestión (ej. `usr` con solo `detail` y `update`), valida `ctx.user_id == item_id` y expón únicamente esas rutas.
- **Filtros y orden por campo relacionado:** usar `column_property(select(<Padre>.<campo>).where(<Padre>.id == <rel>_id).correlate_except(<Padre>).scalar_subquery())` en el modelo para poder incluir `<rel>_<campo>` directamente en `string_fields`, `search_text_fields` y `ordering_fields` de `<Entidad>Filter`. Incluir `<rel>_id` en `uuid_fields`.
- **N:M (no probado en auditoría):** tabla de asociación `Table('<modulo>_<entidad>_<rel>', Base.metadata, ...)` + `relationship(secondary=..., lazy='selectin')`, entrada `<rel>_ids` y manejo explícito en el servicio antes del `commit`.

---

## 4. Reglas obligatorias de la auditoría

1. `size`: default 10, 1..1000 (`size=1001` → 422), `size=0` → todos (`page=1, size=0, next=null, previous=null, first=1, last=1`). `page` 1..1.000.000.
2. `ordering`: inválido → 422 `{"detail": "ordering: invalid field '<campo>'"}`; default `-created_at`.
3. Parámetros repetidos o desconocidos → 422. NUL en query/body → 422. `extra='forbid'` → 422.
4. `escape_like` con `ilike(..., escape='\\')`; `__exact` es `lower(col) == lower(v)`.
5. Soft-delete: transiciones inválidas → 404 `"<Entidad> not found"`; UUID inválido → 422.
6. Visibilidad: listado solo activos por defecto; `deleted_at*` sin `is_active` implica `is_active=false`.
7. Solo `PATCH` para update, delete y restore. `PATCH /update/` cubre parcial y completo (`exclude_unset=True`).
8. Infraestructura intacta (`cnf/db.py`, `BodySizeLimitMiddleware` 1 MiB → 413, handlers `IntegrityError`/`DataError`, CORS). Trailing slash obligatorio (sin barra → 307).

---

## 5. Verificación al terminar

Ejecutar desde `bck-fa`:
1. `.\env\Scripts\alembic.exe upgrade head` y `.\env\Scripts\alembic.exe check`. Verificar en `psql` (`\d <tabla>`) los índices GIN.
2. `.\env\Scripts\python.exe -m unittest discover -s tests -p "test_*.py"` (deben pasar los 6 de `Task` y los nuevos).
3. Arrancar servidor y comprobar `/openapi.json` (solo 6 operaciones en el tag; sin `put`/`delete`).
4. Probar con `curl` las 6 operaciones, `PUT`/`DELETE` → 405, filtros, `search` (`%`, `_`, UUID), `ordering`, paginación (`size=1000/1001/0`), body extra/NUL/1 MiB y relaciones (incluyendo 2 consultas fijas con `size=50`).
5. Repetir inventario con `rg -l -i "<entidad>|mod\.<modulo>\.<submodulo>" bck-fa --glob '!**/.venv*/**' --glob '!**/env/**' --glob '!**/__pycache__/**'`.

---

## 6. Documentación para frontend

Como último paso, tras verificar con `curl`, crear `bck-fa/docs/<modulo>/<entidad>.md` usando `templates/entidad.md` con datos y respuestas reales, y sincronizar `.agents/skills/fastapi-crud/reference/<entidad>.md`. Indicar explícitamente que `PATCH /api/<entidad>/{id}/update/` cubre actualización parcial y completa y que no existen `PUT` ni `DELETE`.
