# Checklist de generación CRUD desde `<entidad>.md` (Vue)

1. Leer `bck-fa/docs/<modulo>/<entidad>.md` y verificar campos, tipos, obligatoriedad, longitudes máximas, enums, relaciones y filtros.
2. Verificar sincronización previa de `frt-vu/src/mod/tsk/tsk/` vs `.agents/skills/vue-crud/reference/task/`.
3. Crear `src/mod/<modulo>/<submodulo>/`:
   - `<submodulo>.type.ts`
   - `<submodulo>.service.ts`
   - `<submodulo>.list.util.ts`, `<submodulo>.list.vue`, `<submodulo>.list.spec.ts`
   - `<submodulo>.form.util.ts`, `<submodulo>.form.vue`, `<submodulo>.form.spec.ts`
   - `<submodulo>.detail.vue`
   - `<submodulo>.page.vue`
4. Registrar ruta en `src/cor/routes.ts` y enlace en sidebar.
5. Añadir claves `es`/`en` en `src/cor/i18n.ts`.
6. Actualizar `.agents/skills/vue-crud/reference/<entidad>.md`.
7. Ejecutar `npm run build`, `npm test`, `npm run lint`.
