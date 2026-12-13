# Checklist de generación CRUD desde `<entidad>.md` (Angular)

1. Leer `bck-dj/docs/<modulo>/<entidad>.md` y verificar campos, tipos, obligatoriedad, longitudes máximas, enums, relaciones y filtros.
2. Verificar sincronización previa de `frt-ng/src/app/mod/tsk/tsk/` vs `.agents/skills/angular-crud/reference/task/`.
3. Crear `src/app/mod/<modulo>/<submodulo>/`:
   - `<submodulo>.type.ts`
   - `<submodulo>.service.ts`
   - `<submodulo>.routes.ts`
   - `<submodulo>-list/` (`ts`, `html`, `util.ts`, `spec.ts`)
   - `<submodulo>-form/` (`ts`, `html`, `util.ts`, `spec.ts`)
   - `<submodulo>-detail/` (`ts`, `html`)
   - `<submodulo>-page/` (`ts`, `html`)
4. Registrar ruta en `src/app/app.routes.ts` y enlace en sidebar.
5. Añadir claves `es`/`en` en `src/app/cor/i18n.ts`.
6. Actualizar `.agents/skills/angular-crud/reference/<entidad>.md`.
7. Ejecutar `npm run build`, `npm test`, `npm run lint`.
