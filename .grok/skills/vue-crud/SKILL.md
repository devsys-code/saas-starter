---
name: vue-crud
description: Genera o amplía un CRUD completo (tipos, servicio TanStack Query, listado, formulario, detalle, página, i18n, exportación y tests Vitest) en frt-vu siguiendo exactamente el patrón de `src/mod/tsk/tsk` (Task). Úsala cuando pidan crear una entidad o módulo nuevo en Vue 3.
---

# Skill `vue-crud` (`frt-vu`)

Genera un CRUD completo en `C:\PROYECTO\TEST002\frt-vu` replicando 1:1 el patrón real de `src/mod/tsk/tsk` (`Task`).

## Flujo obligatorio de Sincronización Previa (Auto-actualización)

Otro agente puede estar mejorando el módulo base `Task`. Por ello, **siempre** antes de generar una entidad nueva:
1. Inspecciona `frt-vu/src/mod/tsk/tsk/` y compáralo con `.agents/skills/vue-crud/reference/task/`.
2. Si detectas mejoras, correcciones o patrones nuevos en `frt-vu` (por ejemplo: cambios en `TblTbody`, composables, manejo de formularios o filtros), actualiza primero `reference/task/` y este `SKILL.md`.
3. Luego aplica el patrón actualizado a la entidad solicitada.

## Lectura de documentación de backend y `<entidad>.md` vivo

- Antes de diseñar tipos, formularios o filtros, lee `bck-fa/docs/<modulo>/<entidad>.md` (y `.agents/skills/fastapi-crud/reference/<entidad>.md`).
- Compara el esquema actual de la entidad contra `.agents/skills/vue-crud/reference/<entidad>.md`. Si hay campos, relaciones, filtros o reglas nuevas o modificadas, crea o actualiza ese `<entidad>.md` automáticamente.

## Reglas de diseño y utilidades

- Respeta `frt-vu/AGENTS.md` (Vue 3.5 `<script setup lang="ts">`, Composition API, `vue-tsc`, `@tanstack/vue-query` v5, `axios`).
- Aplica `/indent-two-spaces` (siempre 2 espacios), `/vue-best-practices`, `/create-adaptable-composable`, `/tailwind-design-system`, `/i18n-expert`, `/data-export-csv-xml`, `/pdf` y `/xlsx`.
- Reutiliza las utilidades compartidas en `src/utl/`: `CrudPage`, `TblTable`, `TblToolbar`, `TblFooter`, `TblFilterPopover`, `UiModal`, `UiAlert`, `UiButton`, `UiIconButton`, `UiBadge`, `UiStatusBadge`, `CrudActionButtons`, `FrmField`, `FrmInput`, `FrmTextarea`, `FrmSelect`, `FrmActions`, `DetailField`, `MetadataBox`, `BaseCrudService`, `utl/ui/classes.ts`.

## Estructura por entidad (`src/mod/<modulo>/<submodulo>/`)

1. `<submodulo>.type.ts`: interfaces `<Entidad>`, `<Entidad>Filter`, constantes de estado.
2. `<submodulo>.service.ts`: `<entidad>Service` extendiendo `BaseCrudService` + `<entidad>Queries` para `@tanstack/vue-query`.
3. `<submodulo>.list.util.ts`, `<submodulo>.list.vue`, `<submodulo>.list.spec.ts`.
4. `<submodulo>.form.util.ts`, `<submodulo>.form.vue`, `<submodulo>.form.spec.ts`.
5. `<submodulo>.detail.vue`.
6. `<submodulo>.page.vue` (estado sincronizado en URL con `router.replace`, modal de confirmación para delete/restore, exportación CSV/XML/Excel/PDF/ZIP).
7. Registro de ruta lazy en `src/cor/routes.ts`, enlace en sidebar (`src/utl/lyt/`), y claves en `src/cor/i18n.ts` (`es` y `en`).

## Verificación obligatoria

Desde `frt-vu`:
1. `npm run build` (`vue-tsc -b && vite build`).
2. `npm test` (Vitest en verde).
3. `npm run lint` (`oxlint` 0 errores, 0 avisos).
4. Ejecutar `/vue-doctor` si hubo cambios estructurales.
