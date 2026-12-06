# AGENTS.md — Frontend (React + Vite + Axios)

## Stack

- **React 19** (`react`, `react-dom`) + **Vite 8** + **TypeScript** (ESM, `"type": "module"`).
- **Axios** (`axios`) para el consumo de la API del backend.
- Aplicación **SPA cliente pura** (no es Next.js ni usa React Server Components).
- Referencias oficiales: https://react.dev · https://vite.dev

## Estructura y convenciones

- `src/main.tsx`: punto de entrada que monta `<App />` en `#root`.
- `src/App.tsx`: componente principal que consume la API del backend (`VITE_API_URL`, `http://localhost:3000` por defecto) usando `axios` y muestra el mensaje de bienvenida con la fecha y hora actual.
- **Configuración mínima**: sin archivos CSS ni assets innecesarios (`App.css`, `index.css`, `src/assets/`).
- **Funciones flecha**: escribir componentes, hooks y helpers con funciones flecha (`const App = () => { ... }`).
- **TypeScript estricto**: `strict: true`, `verbatimModuleSyntax: true`, `noEmit: true`.

## Comandos

- Desarrollo: `npm run dev`
- Compilación y chequeo de tipos: `npm run build` (`tsc -b && vite build`)
- Lint: `npm run lint`
- Vista previa: `npm run preview`

## Skills aplicables (en raíz `.agents/skills` / `.grok/skills`)

- `react-patterns`: patrones idiomáticos de React 18/19 (ignorar secciones exclusivas de RSC/Next.js).
- `vercel-react-best-practices`: optimización de re-renders, bundle y fetching en cliente (ignorar reglas `server-*` y `next/dynamic`).
- `react-doctor`: auditoría de lint, accesibilidad, bundle y arquitectura (`npx react-doctor@latest`).
- `react-testing`: pruebas con React Testing Library + Vitest + MSW cuando la tarea incluya testing.
- `tailwind-design-system`: diseño y estilos con Tailwind CSS v4 cuando se incorpore Tailwind.
