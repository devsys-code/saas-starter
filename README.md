# SaaS Starter · Cuatro implementaciones del mismo contrato

Monorepo con **dos backends y dos frontends equivalentes** de un SaaS multi-tenant. Cualquier frontend habla con cualquiera de los backends: mismas rutas, mismos campos en `snake_case`, mismos roles y el mismo aislamiento por tenant.

| Implementación | Carpeta | Stack |
| :--- | :--- | :--- |
| API NestJS | [bck-nestjs](bck-nestjs/README.md) | NestJS 12, Fastify, Prisma 7, PostgreSQL |
| API Django | [bck-django](bck-django/README.md) | Django 6.1, DRF 3.18, drf-spectacular, SimpleJWT, PostgreSQL |
| Web React | [frt-react](frt-react/README.md) | React 19, Vite 8, Tailwind 4 |
| Web Angular | [frt-angular](frt-angular/README.md) | Angular 22, signals, Signal Forms, Tailwind 4, Vitest |

El orden por defecto de los listados lo decide **solo el backend**: `created_at` descendente y `id` descendente como desempate. Los clientes no envían `order_by` ni `order_dir` hasta que alguien pulsa un encabezado.

## Demo en vivo

- **Aplicación (React):** https://saas-starter-web-zykt.onrender.com
- **API (NestJS):** https://saas-starter-api-zykt.onrender.com · Swagger: https://saas-starter-api-zykt.onrender.com/api
- **Aplicación (Angular):** https://saas-starter-angular-zykt.onrender.com
- **API (Django):** https://saas-starter-django-zykt.onrender.com · Swagger: https://saas-starter-django-zykt.onrender.com/api

> Los servicios del plan gratuito de Render se duermen tras ~15 min sin uso. La primera petición puede tardar ~1 minuto.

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

Cada carpeta tiene su `.env.example` y su README. Resumen:

```bash
# API NestJS (puerto 3000)
cd bck-nestjs && cp .env.example .env
npm ci && npm run db:generate && npm run db:deploy && npm run start:dev

# API Django (puerto 8000) — base PostgreSQL propia, no la de NestJS
cd bck-django && cp .env.example .env
python -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
python manage.py migrate && python manage.py runserver 0.0.0.0:8000

# React (Vite, puerto 5173) — VITE_API_URL apunta al backend elegido
cd frt-react && cp .env.example .env
npm ci && npm run dev

# Angular (puerto 4200) — environment.ts apunta al backend elegido
cd frt-angular && npm ci && npm start
```

Con `ENABLE_SEED=true`, `POST /seed` carga 3 tenants, 300 usuarios y 3000 tareas en una base vacía. La contraseña de demo es `pass123*`.

## Despliegue

`render.yaml` define cuatro servicios gratuitos. NestJS y React conservan los nombres `saas-starter-api` y `saas-starter-web`. Django y Angular son servicios nuevos y usan **otra** base Neon: no comparten `DATABASE_URL` con NestJS.

`/register-tenant` sigue el comportamiento actual (intenta crear un tenant sin sesión) y queda pendiente de decisión. No hay un alta nueva.

## Modelo entidad-relación completo

El modelo de datos detallado (diagrama ER, relaciones, atributos, reglas de negocio, roles y estados) está en [MODELO-ER.md](MODELO-ER.md).
