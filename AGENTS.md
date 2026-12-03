# AGENTS.md — TEST001 Monorepo

Instrucciones globales para todos los agentes trabajando en este repositorio.

## Arquitectura del proyecto

| Carpeta | Stack | Guía específica |
| :--- | :--- | :--- |
| `bck/` | Backend **NestJS 12 + Fastify + Swagger** (TypeScript, ESM, puerto `3000`) | [bck/AGENTS.md](bck/AGENTS.md) |
| `frt/` | Frontend **React 19 + Vite 8 + Axios** (TypeScript, ESM, SPA cliente) | [frt/AGENTS.md](frt/AGENTS.md) |

> Antes de modificar código en `bck/` o `frt/`, lee también el `AGENTS.md` de esa carpeta.

## Reglas transversales

1. **Configuración mínima**: mantener ambos proyectos lo más limpios y ligeros posible; no instalar paquetes ni crear archivos de configuración que no se usen.
2. **Funciones flecha**: preferir funciones flecha en helpers, handlers, bootstrap y componentes React (en controladores y servicios NestJS mantener métodos de clase cuando los decoradores o la inyección de dependencias lo requieran).
3. **Integración API**: `bck/` expone la API en `http://localhost:3000` (con Swagger en `/api` y CORS habilitado); `frt/` la consume mediante `axios`.
4. **Verificación**: después de cambios, comprobar compilación dentro de cada carpeta (`bck/` o `frt/`):
   - `npm run build`
   - `npm run lint`

## Skills centralizadas

Todas las skills del proyecto viven en la raíz:
- `.agents/skills/` (directorio fuente universal)
- `.grok/skills/` (enlaces *junction* a `.agents/skills/`)

### Backend (NestJS)
- `nestjs`, `nestjs-feature`, `nestjs-data`, `nestjs-auth`, `nestjs-production`, `nestjs-testing`

### Frontend (React)
- `react-doctor`, `react-patterns`, `vercel-react-best-practices`, `react-testing`, `tailwind-design-system`
