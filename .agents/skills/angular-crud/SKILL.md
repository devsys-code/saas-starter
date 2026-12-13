---
name: angular-crud
description: Genera o amplía un CRUD completo (tipos, servicio TanStack Query, rutas, listado, formulario, detalle, página, i18n, exportación y tests Vitest) en frt-ng siguiendo exactamente el patrón de `src/app/mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad o módulo nuevo en Angular.
---

# Skill `angular-crud` (`frt-ng`)

Genera un CRUD completo en `C:\PROYECTO\TEST002\frt-ng` replicando 1:1 el patrón real de `src/app/mod/tsk/tsk` (`Task`).

## Flujo obligatorio de Sincronización Previa (Auto-actualización)

Otro agente puede estar mejorando el módulo base `Task`. Por ello, **siempre** antes de generar una entidad nueva:
1. Inspecciona `frt-ng/src/app/mod/tsk/tsk/` y compáralo con `.agents/skills/angular-crud/reference/task/`.
2. Si detectas mejoras, correcciones o patrones nuevos en `frt-ng` (por ejemplo: candados de doble envío, `host: { class: 'contents' }`, `viewChild`, utilidades en `utl/`), actualiza primero `reference/task/` y este `SKILL.md`.
3. Luego aplica el patrón actualizado a la entidad solicitada.

## Lectura de documentación de backend y `<entidad>.md` vivo

- Antes de diseñar tipos, formularios o filtros, lee `bck-dj/docs/<modulo>/<entidad>.md` (y `.agents/skills/django-crud/reference/<entidad>.md`).
- Compara el esquema actual de la entidad contra `.agents/skills/angular-crud/reference/<entidad>.md`. Si hay campos, relaciones, filtros o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.

## Reglas de diseño y utilidades

- Respeta `frt-ng/AGENTS.md` (Angular 22 standalone sin `standalone: true`, `OnPush` por defecto, signals, `input()`/`output()`, `viewChild`, `inject()`, `@if`/`@for`, sin `CommonModule`, sin `ngClass`/`ngStyle`).
- Aplica `/indent-two-spaces` (siempre 2 espacios), `/tailwind-design-system`, `/i18n-expert`, `/data-export-csv-xml`, `/pdf` y `/xlsx`.
- Utiliza las utilidades compartidas en `src/app/utl/`: `CrudPage`, `Table`, `TableToolbar`, `TableFooter`, `TableFilterPopover`, `Modal`, `Alert`, `Button`, `IconButton`, `Badge`, `StatusBadge`, `CrudActionButtons`, `Field`, `Input`, `Textarea`, `Select`, `FormActions`, `DetailField`, `MetadataBox`, `BaseCrudService`, `utl/ui/classes.ts`.

## Estructura por entidad (`src/app/mod/<modulo>/<submodulo>/`)

1. `<submodulo>.type.ts`: interfaces `<Entidad>`, `<Entidad>Filter`, enums/constantes de estado.
2. `<submodulo>.service.ts`: clase `<Entidad>Service extends BaseCrudService<<Entidad>, <Entidad>Filter>` (`resource = '<entidad>'`) + `create<Entidad>Queries(...)` para `@tanstack/angular-query-experimental`.
3. `<submodulo>.routes.ts`: rutas lazy con `provideTanStackQuery(createQueryClient())`.
4. `<submodulo>-list/`: `<submodulo>-list.ts`, `<submodulo>-list.html`, `<submodulo>-list.util.ts`, `<submodulo>-list.spec.ts`.
5. `<submodulo>-form/`: `<submodulo>-form.ts` (con guarda `if (this.submitting()) return;`), `<submodulo>-form.html`, `<submodulo>-form.util.ts`, `<submodulo>-form.spec.ts`.
6. `<submodulo>-detail/`: `<submodulo>-detail.ts`, `<submodulo>-detail.html`.
7. `<submodulo>-page/`: `<submodulo>-page.ts` (con candado síncrono `private saving = false` en `onSubmitForm`, estado sincronizado en URL con `replaceUrl: true`, modal de confirmación para delete/restore, exportación CSV/XML/Excel/PDF/ZIP), `<submodulo>-page.html`.
8. Registro de rutas en `src/app/app.routes.ts`, enlace en sidebar (`src/app/utl/lyt/`), y claves en `src/app/cor/i18n.ts` (`es` y `en`).

## Verificación obligatoria

Desde `frt-ng`:
1. `npm run build` (0 errores y sin avisos de budget).
2. `npm test` (Vitest en verde).
3. `npm run lint` (`oxlint` 0 errores, 0 avisos).
4. Ejecutar `/angular-doctor` si hubo cambios estructurales.
