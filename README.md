# SaaS Starter · Plantilla multi-tenant

Monorepo base para sistemas SaaS: backend **NestJS 12 + Fastify + Prisma 7 + PostgreSQL** (`bck/`) y frontend **React 19 + Vite 8** (`frt/`).

## Demo en vivo

- **Aplicación:** https://saas-starter-web-zykt.onrender.com
- **API:** https://saas-starter-api-zykt.onrender.com · Swagger: https://saas-starter-api-zykt.onrender.com/api

> La API corre en el plan gratuito de Render: tras ~15 min sin uso se duerme y la primera petición puede tardar ~1 minuto en responder.

### Credenciales de demostración

Todas las cuentas usan la contraseña `pass123*` (datos ficticios de demo).

| Rol | Correo | Alcance |
| :--- | :--- | :--- |
| `tenant` (superadmin) | `user1@tenant1.com` | Todos los tenants, suscripciones y pagos |
| `admin` | `user1@tenant2.com` | Usuarios, personas y tareas de Tenant 2 |
| `member` | `user2@tenant2.com` | Lectura y escritura de personas y tareas de Tenant 2 |
| `viewer` | `user81@tenant2.com` | Solo lectura en Tenant 2 |

Los datos de la demo pueden reiniciarse en cualquier momento.

## Desarrollo local

```bash
# Backend
cd bck && cp .env.example .env   # completar DATABASE_URL y JWT_SECRET
npm ci && npm run db:generate && npm run db:deploy && npm run start:dev

# Frontend
cd frt && cp .env.example .env
npm ci && npm run dev
```

Con `ENABLE_SEED=true` en `bck/.env`, `POST /seed` carga datos de prueba en una base vacía.

## Despliegue

`render.yaml` define el Blueprint de Render: la API como web service y el frontend como static site con rewrite SPA. La base de datos es PostgreSQL en Neon (requiere la extensión `pg_trgm`, que crea la migración inicial).
