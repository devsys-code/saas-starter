---
name: react-crud
description: Genera o amplía un CRUD completo (tipos, servicio TanStack Query, listado, formulario, detalle, página, i18n, exportación y tests Vitest) en frt-rx siguiendo exactamente el patrón de `src/mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad o módulo nuevo en React.
---

# Skill `react-crud` (`frt-rx`)

Genera un CRUD completo en `C:\PROYECTO\TEST002\frt-rx` replicando 1:1 el patrón real de `src/mod/tsk/tsk` (`Task`). `frt-rx` es además la referencia visual de diseño del monorepo.

## Flujo obligatorio de Sincronización Previa (Auto-actualización)

Otro agente puede estar mejorando el módulo base `Task`. Por ello, **siempre** antes de generar una entidad nueva:
1. Inspecciona `frt-rx/src/mod/tsk/tsk/` y compáralo con `.agents/skills/react-crud/reference/task/`.
2. Si detectas mejoras, correcciones o patrones nuevos en `frt-rx` (por ejemplo: `savingRef` en `handleSubmitForm`, validaciones, manejo de errores), actualiza primero `reference/task/` y este `SKILL.md`.
3. Luego aplica el patrón actualizado a la entidad solicitada.

## Lectura de documentación de backend y `<entidad>.md` vivo

- Antes de diseñar tipos, formularios o filtros, lee `bck-ns/docs/<modulo>/<entidad>.md` (y `.agents/skills/nestjs-crud/reference/<entidad>.md`).
- Compara el esquema actual de la entidad contra `.agents/skills/react-crud/reference/<entidad>.md`. Si hay campos, relaciones, filtros o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.

## Reglas de diseño y utilidades

- Respeta `frt-rx/AGENTS.md` (React 19.3, TypeScript estricto, React Compiler, `@tanstack/react-query` v5, `axios`, `oxlint`).
- Aplica `/indent-two-spaces` (siempre 2 espacios), `/vercel-react-best-practices`, `/vercel-composition-patterns`, `/tailwind-design-system`, `/i18n-expert`, `/data-export-csv-xml`, `/pdf` y `/xlsx`.
- Reutiliza las utilidades compartidas en `src/utl/`: `CrudPage`, `Table`, `TableToolbar`, `TableFooter`, `TableFilterPopover`, `Modal`, `Alert`, `Button`, `IconButton`, `Badge`, `StatusBadge`, `CrudActionButtons`, `Field`, `Input`, `Textarea`, `Select`, `FormActions`, `DetailField`, `MetadataBox`, `BaseCrudService`, `utl/ui/classes.ts`.

## Estructura por entidad (`src/mod/<modulo>/<submodulo>/`)

1. `<submodulo>.type.ts`: interfaces `<Entidad>`, `<Entidad>Filter`, constantes de estado.
2. `<submodulo>.service.ts`: `<entidad>Service` extendiendo `BaseCrudService` + `<entidad>Queries` para `@tanstack/react-query`.
3. `<submodulo>.list.util.ts`, `<submodulo>.list.tsx`, `<submodulo>.list.test.ts`.
4. `<submodulo>.form.util.ts`, `<submodulo>.form.tsx` (con guarda `if (submitting) return`), `<submodulo>.form.test.ts`.
5. `<submodulo>.detail.tsx`.
6. `<submodulo>.page.tsx` (lazy export default, `savingRef = useRef(false)` en `handleSubmitForm`, estado en URL con `{ replace: true }`, modal de confirmación para delete/restore, exportación CSV/XML/Excel/PDF/ZIP).
7. Registro de ruta lazy en `src/cor/routes.tsx`, enlace en sidebar (`src/utl/lyt/`), y claves en `src/cor/i18n.tsx` (`es` y `en`).

## Verificación obligatoria

Desde `frt-rx`:
1. `npm run build` (`tsc -b && vite build`).
2. `npm test` (Vitest en verde).
3. `npm run lint` (`oxlint` 0 errores, 0 avisos).
4. Ejecutar `/react-doctor` si hubo cambios estructurales.
