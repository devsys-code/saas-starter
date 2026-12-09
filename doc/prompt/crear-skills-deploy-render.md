# Prompt para Antigravity: crear skills de deploy en GitHub y Render (saas-starter)

Copia y pega este documento completo en Antigravity. Es una instrucción de trabajo, no un archivo para commitear.

## Objetivo

Trabajar en `C:\PROYECTO\TEST001` (Windows, PowerShell). El código vive en **un solo monorepo público** con cuatro aplicaciones, no en cuatro repositorios separados:

- Repo: https://github.com/devsys-code/saas-starter
- Rama: `main`
- Carpetas: `bck-nestjs`, `bck-django`, `frt-react`, `frt-angular`

Debes, en este orden:

1. Actualizar o clonar el monorepo, instalar las 4 apps, configurar el entorno local, migrar, sembrar datos de demo, pasar lint/build/test y arrancar las 4 en local. Informa aprobado/fallido por app y **corrige los fallos antes de seguir**.
2. Crear 6 skills operativas (runbooks) de deploy y mantenimiento para GitHub + Render, con el mismo estilo de las skills de referencia que ya conoces (frontmatter, pasos numerados, tablas de pre-checks, comandos exactos, verificación, errores comunes y rollback).
3. Verificar las skills con una revisión en seco (dry-run) por app, **sin romper producción**.
4. Respetar las reglas de seguridad al final de este prompt.

No hagas trabajo extra (no cambies el portafolio, no abras PRs, no redespliegues producción, no actualices dependencias salvo para corregir un fallo del paso 1).

---

## Contexto del proyecto (fuente de verdad)

Cualquier frontend habla con cualquiera de los backends: mismas rutas, campos en `snake_case`, mismos roles (`tenant`, `admin`, `member`, `viewer`) y aislamiento estricto por tenant.

| App | Carpeta | Stack | Puerto local | Servicio Render |
| :--- | :--- | :--- | :--- | :--- |
| API NestJS | `bck-nestjs` | NestJS 12, Fastify, Prisma 7, PostgreSQL, Swagger en `/api` | 3000 | `saas-starter-api` (web, Node, plan free) |
| API Django | `bck-django` | Django 6.1.4, DRF 3.18, drf-spectacular, SimpleJWT, gunicorn, WhiteNoise, Swagger en `/api`, salud en `/health` | 8000 | `saas-starter-django` (web, Python 3.13.18, plan free) |
| Web React | `frt-react` | React 19, Vite 8, Tailwind 4, lucide-react | 5173 | `saas-starter-web` (static, publish `dist`) |
| Web Angular | `frt-angular` | Angular 22, zoneless, signals, Signal Forms, Tailwind 4, Vitest | 4200 | `saas-starter-angular` (static, publish `dist/frt-angular/browser`) |

URLs de demo en vivo:

- NestJS: https://saas-starter-api-zykt.onrender.com/api
- Django: https://saas-starter-django-zykt.onrender.com/api
- React: https://saas-starter-web-zykt.onrender.com
- Angular: https://saas-starter-angular-zykt.onrender.com

Login de demo (datos públicos de demostración, se puede compartir): `user1@tenant1.com` / `pass123*`. Otras cuentas de seed usan la misma contraseña: `user1@tenant2.com` (admin), `user2@tenant2.com` (member), `user81@tenant2.com` (viewer).

Despliegue: plan gratuito de Render mediante el blueprint `render.yaml` en la raíz del repo (se auto-sincroniza con cada push a `main`). Los servicios free se duermen tras unos 15 minutos; la primera petición puede tardar.

Bases de datos: PostgreSQL en Neon, **una base distinta por backend** (NestJS y Django no comparten `DATABASE_URL`). Para migraciones usa la cadena **directa**, no la de `-pooler`, con `sslmode=require`.

Seed: en una base vacía, pon `ENABLE_SEED=true`, ejecuta `POST /seed`, y **vuelve a dejarlo en `false`**. No lo dejes en `true` en producción.

Reglas de producto que las skills deben recordar:

- El orden por defecto lo define **solo el backend**: `created_at DESC`, luego `id DESC`. Los frontends no envían `order_by` ni `order_dir` hasta que el usuario pulsa un encabezado.
- En Angular, controles de formulario y botones tienen **como máximo 25 px de alto**.
- NestJS y React conservan los nombres de servicio `saas-starter-api` y `saas-starter-web` para no recrear los ya desplegados.

Las skills nuevas deben convivir con las que ya existen en `C:\PROYECTO\TEST001\.agents\skills` y `C:\PROYECTO\TEST001\.grok\skills` (`nestjs`, `nestjs-production`, `django`, `django-production`, `angular`, `react-crud`, etc.). No las sobrescribas. Las nuevas son runbooks de **operación y deploy de este monorepo**, no guías genéricas del framework.

---

## Estilo obligatorio de cada skill

Imita este formato (español, operativo, concreto):

```yaml
---
name: nombre-de-la-skill
description: Una sola frase larga que diga qué hace, sobre qué carpeta/servicio, y cierre con Triggers: "frase 1", "frase 2", "/nombre-de-la-skill".
---
```

Luego:

- Título `#` claro.
- Avisos `> [!IMPORTANT]`, `> [!TIP]` y `> [!CAUTION]` cuando aplique.
- Secciones numeradas (`## 0. Pre-checks`, `## 1. ...`).
- Tabla de pre-checks (Check / Dónde / Esperado) antes del primer deploy.
- Diagrama o recuadro de arquitectura breve (quién habla con quién, healthcheck, publish path).
- Comandos **exactos** de este repo (los de más abajo). En Windows usa equivalentes de PowerShell (`Copy-Item`, `.\.venv\Scripts\Activate.ps1`). Si un README está en bash, incluye también la versión PowerShell.
- Variables de entorno: **solo nombres**, nunca valores secretos. Indica cuáles van `sync: false` (se cargan a mano en Render) y cuáles puede generar Render (`generateValue`).
- Sección de **verificación post-deploy** con `curl`, rutas SPA en 200, CORS y un login de demo.
- Sección de **errores comunes y cómo corregirlos**.
- Sección de **rollback**.
- No inventes scripts, puertos, rutas ni nombres de servicio. Si algo no está en el repo, dilo y no lo supongas.

Guarda **la misma** `SKILL.md` (y helpers si los hay) en estas dos rutas, que están en `.gitignore` y son privadas:

- `C:\PROYECTO\TEST001\.agents\skills\<nombre>\SKILL.md`
- `C:\PROYECTO\TEST001\.grok\skills\<nombre>\SKILL.md`

No agregues `.agents/`, `.grok/`, carpetas `skills` ni `doc/` al repositorio público. No hagas commit de nada de este trabajo.

---

## Paso 1 — Clonar o actualizar, instalar y poner a prueba las 4 apps

Este paso es **obligatorio y va primero**. No crees skills hasta que las 4 apps instalen, prueben y arranquen en local (o dejes documentado un bloqueo real, por ejemplo falta de PostgreSQL, y lo resuelvas).

### 1.1 Obtener el código

`C:\PROYECTO\TEST001` ya puede existir y tener `origin` apuntando a `https://github.com/devsys-code/saas-starter.git`. En ese caso **no clones encima**. Haz esto:

1. `git status` y `git remote -v`. No borres cambios locales del usuario. No hagas `reset --hard` ni `push`.
2. Conserva las carpetas ignoradas `.agents`, `.grok` y `doc`.
3. `git fetch origin` y actualiza `main` con `git pull origin main` (o merge/rebase estándar si hace falta).
4. Tras el pull, las carpetas oficiales deben ser `bck-nestjs`, `bck-django`, `frt-react` y `frt-angular`. Si aún ves `bck/` o `frt/` de una copia antigua, no las borres sin revisar; trabaja sobre las carpetas nuevas. Si hay un `.env` local en las carpetas viejas, migra solo los **nombres** de variables a las nuevas `.env` (nunca imprimas secretos).

Si `C:\PROYECTO\TEST001` no existiera:

```powershell
git clone https://github.com/devsys-code/saas-starter.git C:\PROYECTO\TEST001
```

Requisitos locales: Node.js 24, Python 3.13, npm, PostgreSQL local **o** dos bases Neon (una para NestJS y otra para Django). `gh` puede estar autenticado como `devsys-code`.

### 1.2 Configurar `.env` (nunca se commitean)

En cada app: `Copy-Item .env.example .env` y completa valores. No imprimas `DATABASE_URL`, `JWT_SECRET` ni `SECRET_KEY`. No uses la misma base para NestJS y Django.

**`bck-nestjs/.env`** (desde `.env.example`):

| Variable | Notas |
| :--- | :--- |
| `PORT` | `3000` |
| `DATABASE_URL` | PostgreSQL, esquema `public`. En Neon: cadena directa, no `-pooler`. |
| `JWT_SECRET` | Mínimo 32 caracteres aleatorios. Sin él el proceso no arranca. |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:4200` |
| `ENABLE_SEED` | `true` solo para sembrar; después `false`. |

**`bck-django/.env`** (desde `.env.example`):

| Variable | Notas |
| :--- | :--- |
| `DEBUG` | `true` en local |
| `PORT` | `8000` |
| `DATABASE_URL` | Otra base PostgreSQL. En Neon: directa, `sslmode=require`. Hace falta la extensión `pg_trgm` (la crea la migración inicial). |
| `SECRET_KEY` | Distinta de `JWT_SECRET`. Mínimo 50 caracteres. |
| `JWT_SECRET` | Mínimo 32 caracteres. |
| `ALLOWED_HOSTS` | `localhost,127.0.0.1` |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:4200` (sin barra final) |
| `ENABLE_SEED` | `true` solo para sembrar; después `false`. |

**`frt-react/.env`**: `VITE_API_URL=http://localhost:3000` (o `http://localhost:8000` si se prueba contra Django).

**`frt-angular`**: no hay env en runtime. `.env.example` documenta `API_URL`. `ng serve` usa `src/environments/environment.ts` (por defecto `http://localhost:8000`). Para hablar con NestJS local, cambia `apiUrl` a `http://localhost:3000`. No commitees ese cambio si es solo de prueba local.

### 1.3 Instalar, migrar, sembrar, lint, test y build

Ejecuta por app y anota el resultado (OK / FALLO + error). Corrige fallos antes del paso 2.

**NestJS**

```powershell
cd C:\PROYECTO\TEST001\bck-nestjs
npm ci
npm run db:generate
npm run db:deploy
npm test
npm run lint
npm run build
```

`npm test` cubre el orden por defecto. `npm run build` exige `db:generate` antes, porque el cliente Prisma no está en git. Scripts útiles: `start:dev` (local), `start:prod` (`node dist/src/main`), `lint` = `oxlint --type-aware src/ --ignore-pattern '**/*.test.ts'`.

Con `ENABLE_SEED=true` y el API en marcha: `POST http://localhost:3000/seed`. Luego deja `ENABLE_SEED=false`. Swagger: `http://localhost:3000/api`. Salud: `GET /`.

**Django**

```powershell
cd C:\PROYECTO\TEST001\bck-django
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
python manage.py migrate
ruff check apps config tests
pytest
```

`requirements-dev.txt` instala `requirements.txt` más `pytest`, `pytest-django` y `ruff`. Arranque local: `python manage.py runserver 0.0.0.0:8000`. Swagger: `http://localhost:8000/api`. Salud: `http://localhost:8000/health`. Seed: `POST http://localhost:8000/seed` con `ENABLE_SEED=true`, y después volver a `false`.

Opcional, sin imprimir secretos: `python manage.py check --deploy` con `DEBUG=false` y las variables requeridas inyectadas, no mostradas.

**React**

```powershell
cd C:\PROYECTO\TEST001\frt-react
npm ci
npm test
npm run lint
npm run build
```

Scripts: `dev` = Vite, `build` = `tsc -b && vite build`, `lint` = oxlint, `test` = `vitest run`. Publish de producción: `dist`.

**Angular**

```powershell
cd C:\PROYECTO\TEST001\frt-angular
npm ci
npm test
npm run lint
npm run build
```

Scripts: `start` = `ng serve`, `build` = `ng build`, `test` = `ng test --watch=false`, `lint` = `oxlint src`. Publish de producción: `dist/frt-angular/browser`. En Render el build es `npm ci && node scripts/write-env.mjs && npm run build` (escribe `API_URL` en el environment de producción).

### 1.4 Arrancar las 4 apps en local y verificar

Levanta las cuatro (backends en 3000 y 8000, React en 5173, Angular en 4200). Comprueba:

- `curl` de salud: NestJS `GET http://localhost:3000/`, Django `GET http://localhost:8000/health`.
- Swagger de ambos APIs responde.
- Login de demo `POST /auth/login` con `user1@tenant1.com` / `pass123*` contra al menos un backend.
- El frontend elegido carga y no hay errores CORS en consola.
- Un listado inicial **no** envía `order_by` ni `order_dir`.

Informa una tabla: app, instalar, lint, test, build, arranque, notas. Si algo falla, arréglalo (sin commitear secretos) y reejecuta esa app.

---

## Paso 2 — Crear las 6 skills

Crea exactamente estas carpetas y archivos, en **ambos** árboles de skills.

### 2.1 `deploy-nestjs-render`

Runbook para desplegar `bck-nestjs/` en Render.

Debe incluir:

0. Pre-checks: `.env` ignorado, `JWT_SECRET` y `DATABASE_URL` presentes en Render (`sync: false` / `generateValue`), `CORS_ORIGIN` con las URLs públicas de React y Angular (sin barra final), `ENABLE_SEED` no queda en `true` en producción, `npm run db:generate` forma parte del build.
1. Prerrequisitos: Node 24, repo en GitHub, servicio `saas-starter-api` ya definido en el blueprint, base Neon propia.
2. Fragmento relevante de `render.yaml` (nombre, `rootDir: bck-nestjs`, `plan: free`, `region: virginia`, `runtime: node`):
   - `buildCommand: npm ci --include=dev && npm run db:generate && npm run build && npm run db:deploy`
   - (`--include=dev` es obligatorio: Nest CLI, Prisma y TypeScript son `devDependencies` y `NODE_ENV=production` las omitiría.)
   - `startCommand: npm run start:prod`
   - `healthCheckPath: /`
   - `buildFilter` de `bck-nestjs/**` y `render.yaml` (un push que no los toque no redespliega este servicio).
   - env: `NODE_VERSION=24`, `NODE_ENV=production`, `DATABASE_URL` (sync: false), `JWT_SECRET` (generateValue), `CORS_ORIGIN` (sync: false), `ENABLE_SEED` (sync: false).
3. Flujo de deploy habitual: commit en `main` → el blueprint auto-sincroniza → esperar el deploy → verificar. No recrear el servicio ni cambiarle el nombre.
4. Migraciones: `prisma migrate deploy` en el build, con cadena directa de Neon.
5. Seed (solo cuando el usuario lo pida o la base esté vacía): activar `ENABLE_SEED`, `POST /seed`, desactivar.
6. Verificación: `GET /` y `/api` (Swagger); `POST /auth/login` de demo; CORS desde los frontends; el servicio puede tardar en despertar (plan free).
7. Errores comunes: build sin `--include=dev`; Prisma client no generado; conexión con `-pooler` en migraciones; `JWT_SECRET` corto o ausente; CORS mal puesto; servicio dormido; seed dejado en `true`.
8. Rollback: en el dashboard de Render (o MCP/CLI) volver al deploy exitoso anterior; no hacer `git reset` en `main` salvo que el usuario lo pida. Alternativa: revertir el commit y pushear.

### 2.2 `deploy-django-render`

Runbook para `bck-django/`. Misma estructura. Datos exactos:

- Servicio `saas-starter-django`, `rootDir: bck-django`, `runtime: python`, `PYTHON_VERSION=3.13.18`, `region: virginia`, `plan: free`.
- `buildCommand: pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput`
- `startCommand: gunicorn config.wsgi --bind 0.0.0.0:$PORT`
- `healthCheckPath: /health` (exento de redirección HTTPS interna: el proxy de Render habla HTTP).
- `buildFilter`: `bck-django/**` y `render.yaml`.
- env: `DEBUG=false`, `DATABASE_URL` (sync: false, **otra** base Neon, no la de NestJS), `SECRET_KEY` (sync: false, mínimo 50; **no** usar `generateValue` de Render porque se queda corto), `JWT_SECRET` (generateValue, distinta de `SECRET_KEY`), `ENABLE_SEED=false`, `CORS_ORIGIN` (sync: false), `ALLOWED_HOSTS=.onrender.com`.
- Dependencias de producción: las de `requirements.txt` (Django 6.1.4, DRF, drf-spectacular, SimpleJWT, django-filter, django-cors-headers, psycopg, gunicorn, WhiteNoise, argon2-cffi).
- Verificación: `GET /health`, `GET /api` (Swagger), login de demo, CORS, `check --deploy` cuando aplique.
- Errores comunes: `SECRET_KEY` corto; misma `DATABASE_URL` que NestJS; falta `pg_trgm`; healthcheck que sigue redirección HTTPS y falla; `ALLOWED_HOSTS`; WhiteNoise/staticfiles; seed en `true`.
- Rollback igual que NestJS.

### 2.3 `deploy-react-render`

Runbook para `frt-react/` (sitio estático).

- Servicio `saas-starter-web`, `rootDir: frt-react`, `runtime: static`.
- `buildCommand: npm ci && npm run build`
- `staticPublishPath: dist`
- Rewrite SPA: `/*` → `/index.html`
- `buildFilter`: `frt-react/**` y `render.yaml`
- env: `NODE_VERSION=24`, `VITE_API_URL` (sync: false) = URL pública del API elegido, **sin barra final**.
- Tras cambiar `VITE_API_URL` hay que redesplegar el estático (se hornea en el build).
- La URL de este sitio debe estar en `CORS_ORIGIN` del backend.
- Verificación: `curl -sI` de `/`, `/login` y una ruta profunda → 200 (fallback SPA); login de demo en el navegador; sin errores CORS; no se envía orden hasta pulsar un encabezado.
- Errores comunes: `VITE_API_URL` con barra final o apuntando a localhost; CORS; rewrite SPA mal configurado; servicio dormido del API.
- Rollback: deploy anterior en Render, o revertir el commit.

### 2.4 `deploy-angular-render`

Runbook para `frt-angular/`.

- Servicio `saas-starter-angular`, `rootDir: frt-angular`, `runtime: static`.
- `buildCommand: npm ci && node scripts/write-env.mjs && npm run build`
- `staticPublishPath: dist/frt-angular/browser` (no `dist`).
- Rewrite SPA: `/*` → `/index.html`
- `buildFilter`: `frt-angular/**` y `render.yaml`
- env: `NODE_VERSION=24`, `API_URL` (sync: false) = URL pública del API, sin barra final. `write-env.mjs` la escribe en el environment de producción **antes** del build. Si falta, el placeholder del repo puede quedar mal y hay que corregirlo.
- Local: `npm start` usa `environment.ts`. No hay variables de runtime en el estático publicado.
- Recordar la regla de **25 px** de alto en formularios y botones, y el orden por defecto solo en el backend.
- Añadir la URL pública de Angular a `CORS_ORIGIN` del backend.
- Verificación: `curl -sI` de `/`, `/login` y una ruta profunda → 200; login de demo; toolbar de iconos del login (registrar tenant, idioma, pantalla completa, tema) como en React; sin CORS; controles a 25 px.
- Errores comunes: publish path incorrecto; `API_URL` no inyectada (`write-env.mjs` omitido); CORS; toolbar o altura de formularios rotas tras un cambio visual.
- Rollback igual que React.

### 2.5 `github-render-setup`

Skill de **inventario y alta**: conectar el repo de GitHub con Render, el blueprint, las variables, Neon y la API/MCP o CLI de Render. Es el punto de entrada cuando el usuario dice «conectar GitHub», «blueprint», «variables de Render», «Neon».

Debe incluir:

1. Inventario fijo (tabla): los 4 servicios, región `virginia`, plan free, `rootDir`, healthcheck o publish path, y las 4 URLs de demo. Bases Neon: una para NestJS y otra para Django (nombres de proyecto/base si se conocen; **nunca** la cadena de conexión).
2. Cómo conectar el repo `devsys-code/saas-starter` a Render (Blueprint / sync automático de `render.yaml` en `main`). No recrear `saas-starter-api` ni `saas-starter-web`.
3. Tabla de variables por servicio: nombre, `sync: false` / `generateValue` / valor fijo del blueprint, y para qué sirve. Solo nombres.
4. Neon: crear o reutilizar dos proyectos/bases; usar conexión directa en `DATABASE_URL`; `sslmode=require`; no compartir bases entre backends.
5. Uso de Render MCP o CLI (si está disponible en el entorno) para listar servicios, logs y deploys. Si pide autenticación, indicarlo y no inventar tokens. Nunca imprimir secretos que devuelva la API.
6. CORS: `CORS_ORIGIN` de cada API debe incluir ambas URLs de frontend, sin barra final. `ALLOWED_HOSTS` de Django: `.onrender.com`.
7. Plan free: sueño ~15 min; primer request lento; no es un error de deploy.
8. Qué no hacer: commitear `.env`; pegar secretos en el chat o en la skill; rotar secretos en voz alta; borrar servicios para «renombrarlos».

### 2.6 `saas-starter-mantenimiento`

Runbook de operación rutinaria (no un reset destructivo de producción). Triggers del tipo «mantenimiento», «logs», «salud», «redeploy», «rollback», «seed», «servicios dormidos».

Debe incluir:

1. Comprobaciones de salud: `GET https://saas-starter-api-zykt.onrender.com/` y `GET https://saas-starter-django-zykt.onrender.com/health`; Swagger `/api`; frontends `/` y `/login`. Si no responden, esperar el wake-up del plan free y reintentar antes de declarar un incidente.
2. Logs y deploys: dashboard, CLI o MCP. No volcar secretos.
3. Redeploy: push a `main` (el `buildFilter` evita redesplegar servicios no tocados) o deploy manual del servicio afectado.
4. Rollback: deploy anterior en Render; o revert en git si el usuario lo pide. Confirmar salud después.
5. Reseed (solo con petición explícita): `ENABLE_SEED=true` en el API, `POST /seed`, volver a `false`. Advertir que esto reinstala datos de demo y no debe hacerse a la ligera en un entorno con datos reales. `POST /reset` existe cuando el seed está habilitado; documentarlo con la misma precaución.
6. Actualización de dependencias: cambiar en la carpeta de la app, pasar lint/test/build en local (paso 1), y solo entonces pushear. No mezclar un bump de dependencias con un cambio funcional si se puede evitar.
7. CORS, `VITE_API_URL` y `API_URL` cuando cambie una URL pública (requiere redespliegue del estático).
8. Qué no hacer en mantenimiento rutinario: borrar bases Neon, rotar `JWT_SECRET`/`SECRET_KEY` sin avisar (invalida sesiones), dejar `ENABLE_SEED=true`, commitear `.env`, imprimir secretos.

---

## Paso 3 — Verificar las skills (dry-run, sin tocar producción)

Por cada una de las 4 apps:

1. Abre `render.yaml` de la raíz y contrasta nombre, `rootDir`, `buildCommand`, `startCommand` o `staticPublishPath`, `healthCheckPath`, rutas SPA, `buildFilter` y **nombres** de variables con lo escrito en la skill. Si hay divergencia, corrige la skill (el yaml del repo manda).
2. Confirma que los comandos locales de la skill coinciden con `package.json`, `requirements.txt` / `requirements-dev.txt` y los README.
3. Si hay Render MCP o CLI autenticado, **solo lectura**: listar servicios y el último deploy. No dispares un deploy, no cambies variables, no actives `ENABLE_SEED`.
4. Opcional: `curl` de salud a las URLs vivas (acepta un wake-up lento). Un login de demo contra el API público está permitido; no alteres datos más allá de un `POST /auth/login`.

Entrega un informe breve: skill creada (ambas rutas), coincidencia con `render.yaml` (sí/no), y resultado del dry-run. No hagas push ni commit.

---

## Paso 4 — Reglas de seguridad (debe restablecerlas cada skill y tu informe final)

- Nunca commitees archivos `.env` ni secretos.
- Nunca imprimas `DATABASE_URL`, `JWT_SECRET` ni `SECRET_KEY` (ni en el chat, ni en las skills, ni en logs que copies).
- Nunca agregues al repo público `.agents/`, `.grok/`, carpetas `skills` ni `doc/` (ya están en `.gitignore`).
- No uses valores de ejemplo que parezcan credenciales reales.
- La contraseña de demo `pass123*` sí puede documentarse: es dato público de demostración.
- No menciones proyectos, clientes, marcas, dominios o servidores ajenos a `saas-starter`.

---

## Criterio de terminado

- Las 4 apps están instaladas y probadas en `C:\PROYECTO\TEST001`, con tabla de resultados.
- Existen las 6 skills en `.agents/skills` y las mismas 6 en `.grok/skills`, cada una con `SKILL.md` y frontmatter válidos.
- El dry-run confirma que las skills coinciden con `render.yaml` y los scripts del repo.
- No hay commits, ni secretos en el texto, ni cambios de producción.
