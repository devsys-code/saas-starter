# AGENTS.md — frt-rx (React)

## Stack
- **Framework**: React 19.3 + TypeScript + Vite 8 + React Compiler (`babel-plugin-react-compiler`)
- **Data Fetching**: `@tanstack/react-query` + `axios`
- **Linter**: `oxlint`

## Scripts
- `npm run dev`: servidor de desarrollo con Vite
- `npm run build`: verificación de tipos (`tsc -b`) y build de producción (`vite build`)
- `npm run lint`: análisis estático con `oxlint`
- `npm run preview`: vista previa del build

## Convenciones y Skills
- Consultar las skills en `../.agents/skills/`: `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-view-transitions`, `react-doctor`, `web-design-guidelines`.
- Mantener tipado estricto en TypeScript y componentes funcionales pequeños y componibles.
- Evitar duplicación de lógica; verificar con `npm run build` y `npm run lint` tras cada cambio.
