# AGENTS.md — TEST001 Monorepo

Instrucciones globales para todos los agentes trabajando en este repositorio.

## Arquitectura del proyecto

| Carpeta | Stack | Guía específica |
| :--- | :--- | :--- |
| `bck-nestjs/` | Backend **NestJS 12 + Fastify + Swagger** (TypeScript, ESM, puerto `3000`) | [bck-nestjs/AGENTS.md](bck-nestjs/AGENTS.md) |
| `bck-django/` | Backend **Django 6.1 + DRF** (Python 3.13, puerto `8000`) | [bck-django/README.md](bck-django/README.md) |
| `frt-react/` | Frontend **React 19 + Vite 8 + Axios** (TypeScript, ESM, SPA cliente) | [frt-react/AGENTS.md](frt-react/AGENTS.md) |
| `frt-angular/` | Frontend **Angular 22** (zoneless, signals, puerto `4200`) | [frt-angular/README.md](frt-angular/README.md) |

> Antes de modificar código en `bck-nestjs/` o `frt-react/`, lee también el `AGENTS.md` de esa carpeta. Django y Angular se documentan en el README de su carpeta.

## Reglas transversales

1. **Configuración mínima**: mantener ambos proyectos lo más limpios y ligeros posible; no instalar paquetes ni crear archivos de configuración que no se usen.
2. **Funciones flecha**: preferir funciones flecha en helpers, handlers, bootstrap y componentes React (en controladores y servicios NestJS mantener métodos de clase cuando los decoradores o la inyección de dependencias lo requieran).
3. **Integración API**: `bck-nestjs/` expone la API en `http://localhost:3000` (con Swagger en `/api` y CORS habilitado); `frt-react/` la consume mediante `axios`. Django y Angular usan el mismo contrato.
4. **Verificación**: después de cambios, comprobar compilación dentro de la carpeta tocada (`bck-nestjs/` o `frt-react/`):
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
