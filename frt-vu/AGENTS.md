# AGENTS.md — frt-vu (Vue 3)

## Stack
- **Framework**: Vue 3.5 + TypeScript + Vite 8 + `vue-tsc`
- **Data Fetching**: `@tanstack/vue-query` + `axios`

## Scripts
- `npm run dev`: servidor de desarrollo con Vite
- `npm run build`: verificación de tipos (`vue-tsc -b`) y build de producción (`vite build`)
- `npm run preview`: vista previa del build

## Convenciones y Skills
- Consultar las skills en `../.agents/skills/`: `vue-best-practices`, `vue-debug-guides`, `vue-doctor`, `vue-pinia-best-practices`, `vue-router-best-practices`, `create-adaptable-composable`.
- Usar siempre Composition API con `<script setup lang="ts">`.
- En composables reutilizables, aceptar entradas `MaybeRef` / `MaybeRefOrGetter` y normalizar con `toValue()` / `toRef()`.
- Verificar cambios con `npm run build`.
