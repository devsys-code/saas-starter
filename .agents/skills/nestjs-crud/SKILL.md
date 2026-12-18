---
name: nestjs-crud
description: Genera o amplía un CRUD (modelo Prisma multi-archivo, migración con índices trigram, DTOs con `DtoField`, filtro `FilterConfig`, servicio `BaseService`, controller con decoradores `Crud*`, módulo, registro en `AppModule`, tests y documentación para frontend) en bck-ns siguiendo exactamente el patrón de `src/mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad, un módulo o un submódulo nuevo en el backend NestJS.
---

# Skill `nestjs-crud` (`bck-ns`)

Genera un CRUD completo en `bck-ns/` copiando 1:1 el patrón real de `src/mod/tsk/tsk` (`Task`) y `prisma/mod/tsk/task.prisma`.

## Reglas de diseño

- **Fuente de verdad: el código real de `bck-ns`.** Antes de generar, relee `bck-ns/prisma/mod/tsk/task.prisma` y `bck-ns/src/mod/tsk/tsk/*.ts` y compáralos con `reference/task/`. Si difieren, manda el repo y debes avisarlo.
- **Documentación viva de entidades (`<entidad>.md`):** Cada vez que esta skill cree, modifique o mencione una entidad (por ejemplo `task`, `tenant`, `user`, `person`), compara el esquema/tabla actual contra `.agents/skills/nestjs-crud/reference/<entidad>.md`. Si hay campos, relaciones, índices o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.
- **No inventes archivos que no existan en la referencia.** `Task` no tiene `entities/`, `*.repository.ts`, `index.ts` de barril, TypeORM, Zod, `NodeAdapter`, CQRS, Jest/Vitest ni `*.spec.ts` dentro de `src`. La única excepción nueva es `docs/<modulo>/<entidad>.md`.
- **Estilo idéntico a `Task`:**
  - Indentación de **2 espacios** y comillas simples (`.prettierrc`).
  - ESM con imports relativos terminados en **`.js`**.
  - `import type` para tipos.
  - Métodos de servicio como propiedades flecha (`list<Entidad> = (...) => this.list(...)`).
  - Decoradores `Crud*` de `utl/decorator.util.js`, `DtoField` de `utl/base.dto.js`, `FilterConfig` en `SCREAMING_SNAKE`.
- **Copia, luego reemplaza.** Copia cada archivo de `reference/task/` (o `bck-ns/src/mod/tsk/tsk/`) y reemplaza nombres, campos y relaciones.
- **Exactamente 6 operaciones por entidad** (`PUT` y `DELETE` devuelven 404):

| Operación | Método y ruta | Decorador | Controller = servicio |
|---|---|---|---|
| list | `GET /api/<entidad>` | `@CrudList('<Entidad>')` | `list<Entidad>` |
| detail | `GET /api/<entidad>/:id` | `@CrudDetail('<Entidad>')` + `@ApiActiveQuery()` | `detail<Entidad>` |
| create | `POST /api/<entidad>/create` | `@CrudCreate('<Entidad>')` | `create<Entidad>` |
| update (parcial o completo) | `PATCH /api/<entidad>/:id/update` | `@CrudPatchUpdate('<Entidad>')` | `update<Entidad>` |
| delete | `PATCH /api/<entidad>/:id/delete` | `@CrudPatchDelete('<Entidad>')` | `delete<Entidad>` |
| restore | `PATCH /api/<entidad>/:id/restore` | `@CrudRestore('<Entidad>')` | `restore<Entidad>` |

---

## 1. Parámetros de entrada y nombres derivados

Antes de escribir código, deduce o pide estos parámetros y muestra la tabla resuelta al usuario:

| Parámetro | Descripción | Ejemplo (`Task`) | Ejemplo nuevo |
|---|---|---|---|
| `modulo` | `src/mod/<modulo>/` y `prisma/mod/<modulo>/` | `tsk` | `usr` |
| `submodulo` | `src/mod/<modulo>/<submodulo>/` y prefijo `<submodulo>.*.ts` | `tsk` | `per`, `usu` |
| `Entidad` | Modelo Prisma y clases | `Task` | `Persona`, `Usuario` |
| `entidad` | Ruta `api/<entidad>`, archivos `<entidad>.dto.ts`/`.filter.ts`/`.prisma` y `.md` | `task` | `persona`, `usuario` |
| `tabla` | `@@map("<modulo>_<entidad>")` | `tsk_task` | `usr_persona`, `usr_usuario` |
| `campos` | Tipo Prisma, `@db.*`, opcional, `@default`, enum Prisma, `@unique`, `@@index` | `title`, `description`, `status` | `nombre`, `apellido`, ... |
| `relaciones` | 1:1, 1:N o N:M | (ninguna) | `Usuario.persona_id` 1:1 → `Persona` |
| `busqueda` | Campos de `searchTextFields` (cada uno con índice GIN trigram) | `title`, `description` | `nombre`, `apellido`, `documento` |

Nombres derivados:
- `Create<Entidad>Dto`, `Update<Entidad>Dto` (no existe `Replace<Entidad>Dto`).
- `<ENTIDAD>_FILTER_CONFIG`, `build<Entidad>WhereFilter`, `build<Entidad>OrderBy`.
- `<Entidad>Service`, `<Entidad>Controller`, `<Entidad>Module`.
- `@ApiTags('<Entidad>s')`.
- Enum Prisma: `<Entidad><Campo>` (p. ej. `TaskStatus`).

### Supuestos y convenciones a confirmar con el usuario
1. Código del submódulo (p. ej. `usu` para `Usuario`).
2. Convenciones de **relaciones** (sección 3), incluyendo cambios opcionales en `src/utl/crud.service.ts` (`include`) y `src/utl/filter.ts` (`relationPaths`) si se requieren.
3. Si `CrudList` sigue documentando `status` para todas las entidades o se añade soporte opcional por entidad.
4. Ubicación y formato de `docs/<modulo>/<entidad>.md`.

---

## 2. Procedimiento paso a paso

1. **Releer `bck-ns/prisma/mod/tsk/task.prisma` y `bck-ns/src/mod/tsk/tsk/*.ts`** y verificar que coinciden con `reference/task/`.
2. **Crear `prisma/mod/<modulo>/<entidad>.prisma`** copiando `reference/task/task.prisma`:
   - `id String @id @db.Uuid` (sin `@default`, el UUIDv7 lo genera `BaseService.create`).
   - Campos de auditoría `is_active`, `created_at`, `updated_at`, `deleted_at`.
   - `@@index([is_active])`, `@@index([created_at(sort: Desc)])`, `@@index([is_active, created_at(sort: Desc)])`, `@@index([<enum>])` si hay enum.
   - Un índice GIN por cada campo de `busqueda`: `@@index([<campo>(ops: raw("gin_trgm_ops"))], type: Gin, map: "<tabla>_<campo>_trgm_idx")`.
   - `@@map("<modulo>_<entidad>")`.
3. **Validar y migrar Prisma:**
   - `npx prisma validate`
   - `npx prisma migrate dev --create-only --name init_<modulo>_<entidad>`
   - Revisar el SQL generado: confirmar `CREATE EXTENSION IF NOT EXISTS pg_trgm;` (si aún no está habilitada en la BD), `USING GIN` y que no haya `DROP INDEX` inesperados (p. ej. de `tsk_task_*_trgm_idx`).
   - `npx prisma migrate dev` (o `deploy`) y `npx prisma generate`.
   - Verificar `npx prisma migrate diff --from-config-datasource --to-schema prisma --exit-code` → exit code 0 ("No difference detected").
4. **Crear `src/mod/<modulo>/<submodulo>/<entidad>.dto.ts`** copiando `reference/task/task.dto.ts`:
   - Importar enums desde `../../../../generated/prisma/enums.js`.
   - Definir `Create<Entidad>Dto` y `Update<Entidad>Dto` con `@DtoField(...)`.
5. **Crear `src/mod/<modulo>/<submodulo>/<entidad>.filter.ts`** copiando `reference/task/task.filter.ts`:
   - Definir `<ENTIDAD>_FILTER_CONFIG: FilterConfig`, `build<Entidad>WhereFilter` y `build<Entidad>OrderBy`.
6. **Crear `src/mod/<modulo>/<submodulo>/<submodulo>.service.ts`** copiando `reference/task/tsk.service.ts`:
   - Extender `BaseService<<Entidad>, Create<Entidad>Dto, Update<Entidad>Dto>`.
   - Pasar `prisma.<entidadCamel> as unknown as PrismaDelegate<<Entidad>>`, `<ENTIDAD>_FILTER_CONFIG`, `'<Entidad>'`.
   - Definir los 6 métodos flecha (`list<Entidad>`, `detail<Entidad>`, `create<Entidad>`, `update<Entidad>`, `delete<Entidad>`, `restore<Entidad>`).
7. **Crear `src/mod/<modulo>/<submodulo>/<submodulo>.controller.ts`** copiando `reference/task/tsk.controller.ts`:
   - `@ApiTags('<Entidad>s')` y `@Controller('api/<entidad>')`.
   - Mantener `listQueryPipe` y `detailQueryPipe`.
   - Usar `@CrudList`, `@CrudCreate`, `@CrudDetail` + `@ApiActiveQuery()`, `@CrudPatchUpdate`, `@CrudPatchDelete`, `@CrudRestore`.
8. **Crear `src/mod/<modulo>/<submodulo>/<submodulo>.module.ts`** copiando `reference/task/tsk.module.ts`.
9. **Registrar en `src/app.module.ts`:**
   - Importar `<Entidad>Module` (con extensión `.js`) y añadirlo a `imports`.
10. **Crear `test/<modulo>-<entidad>.spec.mjs`** copiando `reference/task/fixes.spec.mjs`:
    - Usar `node:test` + `node:assert/strict` sobre `dist/` con delegados simulados y `fastify.inject`.
    - Probar `escapeLike`, `deleted_at` + `is_active`, repetidos/desconocidos/ordering → 400, PATCH parcial/completo y `null` → 400, `PUT`/`DELETE` → 404, `size=1000/1001/0`, y pipeline completo Fastify + `ValidationPipe` + `AppFilter`.

---

## 3. Relaciones (convención a confirmar — sin ejemplo en `Task`)

`Task` no tiene relaciones. Si la entidad nueva tiene FKs o M2M, **confirma esta convención con el usuario**:

- **FK:** `onDelete: Restrict` (nunca `CASCADE`). Soft-delete del padre no se bloquea ni propaga por defecto.
- **Escritura:** `<rel>_id` con `@DtoField({ type: 'uuid' })`. En el servicio, validar que el padre exista y esté activo con `buildActiveFilter(true)` (lanzar `BadRequestException('<rel>_id: not found or inactive')`). En 1:1 (`@unique`), Prisma P2002 devuelve 409 automáticamente.
- **Lectura anidada y sin N+1:** requiere pasar `include` opcional como 4.º parámetro de `BaseService` (`src/utl/crud.service.ts`) en `findMany`, `findFirst` y `create`.
- **Filtros y orden por campo relacionado:** requiere `relationPaths?: Record<string, readonly string[]>` en `FilterConfig` (`src/utl/filter.ts`) para anidar `{ persona: { nombre: ... } }` en `where` (incluyendo `OR` de `search`) y en `orderBy`.
- **N:M (no probado en auditoría):** modelo de unión explícito `<Hijo><Rel>` con `@@id([<hijo>_id, <rel>_id])` y `@@map("<modulo>_<hijo>_<rel>")`, más `prisma.$transaction([...])` en el servicio.
- **Composición entre módulos (DRY) y lectura aplanada:**
  - Si un módulo crea o actualiza otra entidad (ej. `per` gestionando `usr`, o `tnt` creando su `admin`), reutiliza los helpers/DTOs del módulo propietario dentro de `prisma.$transaction` sin duplicar hashing, normalización ni validaciones de rol, y sin emitir `access_token` en el alta.
  - En módulos compuestos (`per`), aplana los campos relacionados en el mismo nivel del JSON de `list`/`detail` con prefijo `<rel>_` (ej. `user_id`, `user_email`, `user_role`, `user_tenant_id`, `user_is_active`) usando un único helper `flatten*` y `include` sin N+1.
  - Si un módulo queda restringido a autogestión (ej. `usr` con solo `detail` y `update`), valida `id === ctx.userId` y expón únicamente los endpoints permitidos.

---

## 4. Reglas obligatorias de la auditoría

1. `size`: default 10, 1..1000 (`size=1001` → 400), `size=0` → todos (`page=1, size=0, next=null, previous=null, first=1, last=1`). `page` 1..1.000.000.
2. `ordering`: inválido → 400 `"ordering: invalid field '<campo>'"`; default `-created_at`.
3. Repetidos → 400 (salvo `uuidFields` como `id`). Desconocidos → 400. NUL en query/body → 400. Extra props → 400.
4. `escapeLike` con `mode: 'insensitive'`.
5. Soft-delete: `updateMany` condicionado por estado; transición inválida → 404 `"<Entidad> not found"`; UUID inválido → 400.
6. Visibilidad: listado solo activos por defecto. **Diferencia con dj/fa:** en `bck-ns`, filtrar por `deleted_at*` sin `is_active=false` devuelve 0 resultados; el frontend debe enviar `is_active=false`.
7. Solo `PATCH` para update, delete y restore (`PUT` y `DELETE` → 404). `main.ts` ya acepta body vacío con `Content-Type: application/json` en `PATCH /delete` y `/restore`.
8. Rutas **sin barra final** (con barra → 404).

---

## 5. Verificación al terminar

Ejecutar desde `bck-ns`:
1. `npx prisma validate` y `npx prisma migrate diff --from-config-datasource --to-schema prisma --exit-code` (exit code 0).
2. `npx tsc --noEmit --noUnusedLocals --noUnusedParameters`.
3. `npx oxlint --type-aware src/`.
4. `npm test` (build + todos los `test/*.spec.mjs`, incluidos los 15 de `Task` y los nuevos).
5. Arrancar (`npm run start`) y verificar `/docs`, luego probar con `curl` (sin barra final) las 6 operaciones, `PUT`/`DELETE` → 404, filtros, `search`, `ordering`, paginación, body > 1 MiB → 413 y relaciones.
6. Repetir inventario con `rg -l -i "<entidad>|<submodulo>" bck-ns --glob '!**/node_modules/**' --glob '!**/dist/**' --glob '!**/generated/**'`.

---

## 6. Documentación para frontend

Como último paso, tras verificar con `curl`, crear `bck-ns/docs/<modulo>/<entidad>.md` usando `templates/entidad.md` con datos y respuestas reales, y sincronizar `.agents/skills/nestjs-crud/reference/<entidad>.md`. Indicar explícitamente que `PATCH /api/<entidad>/{id}/update` cubre actualización parcial y completa, que no existen `PUT` ni `DELETE`, y que las rutas no llevan barra final.
