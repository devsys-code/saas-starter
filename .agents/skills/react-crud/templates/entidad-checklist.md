# Checklist de generación CRUD desde `<entidad>.md` (React)

1. Leer `bck-ns/docs/<modulo>/<entidad>.md` y verificar campos, tipos, obligatoriedad, longitudes máximas, enums, relaciones y filtros.
2. Verificar sincronización previa de `frt-rx/src/mod/tsk/tsk/` vs `.agents/skills/react-crud/reference/task/`.
3. Crear `src/mod/<modulo>/<submodulo>/`:
   - `<submodulo>.type.ts`
   - `<submodulo>.service.ts`
   - `<submodulo>.list.util.ts`, `<submodulo>.list.tsx`, `<submodulo>.list.test.ts`
   - `<submodulo>.form.util.ts`, `<submodulo>.form.tsx`, `<submodulo>.form.test.ts`
   - `<submodulo>.detail.tsx`
   - `<submodulo>.page.tsx`
4. Registrar ruta en `src/cor/routes.tsx` y enlace en sidebar.
5. Añadir claves `es`/`en` en `src/cor/i18n.tsx`.
6. Actualizar `.agents/skills/react-crud/reference/<entidad>.md`.
7. Ejecutar `npm run build`, `npm test`, `npm run lint`.
