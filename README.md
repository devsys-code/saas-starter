# SaaS Starter

SaaS Starter es un monorepo de referencia para aplicaciones SaaS **multi-tenant** y **multi-moneda**. Incluye nueve módulos funcionales con paridad entre tres stacks backend y sus tres frontends emparejados, para comparar implementaciones o elegir la combinación adecuada para cada equipo.

Los módulos compartidos son: tenants, usuarios, personas, autenticación, tareas, monedas, tasas de cambio, suscripciones y pagos.

## Stacks y demos

| Pareja | API local | Frontend local | Demo en Render | Swagger / OpenAPI |
| --- | --- | --- | --- | --- |
| Django + Angular ([bck-dj](bck-dj/) · [frt-ng](frt-ng/)) | `http://localhost:8000/api` (rutas con `/` final) | `http://localhost:4200` | Frontend: `https://saas-starter-frt-ng.onrender.com` · API: `https://saas-starter-bck-dj.onrender.com` | [Local] `http://localhost:8000/api/docs/` · Render: `https://saas-starter-bck-dj.onrender.com/api/docs/` |
| NestJS + React ([bck-ns](bck-ns/) · [frt-rx](frt-rx/)) | `http://localhost:3000/api` (rutas sin `/` final) | `http://localhost:5173` | Frontend: `https://saas-starter-frt-rx.onrender.com` · API: `https://saas-starter-bck-ns.onrender.com` | [Local] `http://localhost:3000/api/docs` · Render: `https://saas-starter-bck-ns.onrender.com/api/docs` |
| FastAPI + Vue ([bck-fa](bck-fa/) · [frt-vu](frt-vu/)) | `http://localhost:8001/api` (rutas con `/` final) | `http://localhost:5174` | Frontend: `https://saas-starter-frt-vu.onrender.com` · API: `https://saas-starter-bck-fa.onrender.com` | [Local] `http://localhost:8001/api/docs` · Render: `https://saas-starter-bck-fa.onrender.com/api/docs` |

Las URLs de Render corresponden a los servicios de demo ya publicados. El blueprint está en [`render.yaml`](render.yaml); configura las variables requeridas y las URLs públicas en el dashboard de Render antes del primer despliegue.

## Documentación

<a id="documentacion"></a>

### Contratos y API

- [Contrato Task — Django](bck-dj/docs/tsk/task.md) · [OpenAPI Django](http://localhost:8000/api/schema/)
- [Contratos del backend NestJS](bck-ns/docs/) · [Swagger NestJS](http://localhost:3000/api/docs)
- [Contrato Task — FastAPI](bck-fa/docs/tsk/task.md) · [OpenAPI FastAPI](http://localhost:8001/api/openapi.json)

### Guías por proyecto

| Proyecto | README | Guía para agentes |
| --- | --- | --- |
| [bck-dj](bck-dj/) | [README](bck-dj/README.md) | [AGENTS.md](bck-dj/AGENTS.md) |
| [frt-ng](frt-ng/) | [README](frt-ng/README.md) | [AGENTS.md](frt-ng/AGENTS.md) |
| [bck-ns](bck-ns/) | [README](bck-ns/README.md) | [AGENTS.md](bck-ns/AGENTS.md) |
| [frt-rx](frt-rx/) | [README](frt-rx/README.md) | [AGENTS.md](frt-rx/AGENTS.md) |
| [bck-fa](bck-fa/) | [README](bck-fa/README.md) | [AGENTS.md](bck-fa/AGENTS.md) |
| [frt-vu](frt-vu/) | [README](frt-vu/README.md) | [AGENTS.md](frt-vu/AGENTS.md) |

- [Comandos de desarrollo y producción](doc/produccion.md)
- [Catálogo y procedencia de skills de IA](docs/skills.md) · [Repositorio `devsys-code/ai-skills`](https://github.com/devsys-code/ai-skills)

## Instalación local rápida

Requisitos: Git, Node.js compatible con Angular 22/Vite 8, Python 3.14.3 y PostgreSQL. Crea una base de datos o un esquema independiente para cada backend; después copia su `.env.example` a `.env` y sustituye los valores de ejemplo por la conexión y secretos locales. En particular, FastAPI requiere `JWT_SECRET` y `DATABASE_URL`.

### Backend

Ejecuta cada bloque desde su carpeta:

```powershell
# Django
cd bck-dj
py -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
python manage.py migrate
python -m mod.sed.seed
python manage.py runserver 8000
```

Para Django en local, configura `DEBUG=True` y `SECURE_SSL_REDIRECT=False` en `bck-dj/.env`.

```powershell
# NestJS
cd bck-ns
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npx prisma migrate deploy
python src/mod/sed/seed.py
npm run start:dev
```

```powershell
# FastAPI
cd bck-fa
py -m venv env
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
alembic upgrade head
python -m mod.sed.seed
uvicorn main:app --reload --port 8001
```

El seed de NestJS es un script Python que requiere `psycopg` disponible en el intérprete Python utilizado. En cada proyecto, configura primero `DATABASE_URL`; no uses los valores de ejemplo como credenciales reales.

### Frontend

En cada frontend, copia `.env.example` a `.env` y confirma que la URL de API corresponda al backend emparejado:

```powershell
# Terminal 1
cd frt-ng
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm start
```

```powershell
# Terminal 2
cd frt-rx
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

```powershell
# Terminal 3
cd frt-vu
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Cada pareja puede ejecutarse simultáneamente en los puertos de la tabla. Para la ejecución normal del frontend, abre otra terminal por comando desde la raíz; en PowerShell también puedes usar `Set-Location` antes de cada bloque.

### Credenciales de demo

Los scripts seed de los tres backends crean estos usuarios. La clave compartida es solo para desarrollo y demos:

| Usuario | Tenant / rol | Clave |
| --- | --- | --- |
| `tenant@us.demo.local` | us-miami / tenant | `Demo123!` |
| `admin@ve.demo.local` | ve-caracas / admin | `Demo123!` |
| `admin@es.demo.local` | es-madrid / admin | `Demo123!` |
| `viewer@us.demo.local` | us-miami / viewer | `Demo123!` |

No uses las credenciales demo en producción.

## Despliegue en Render

El blueprint define los tres backends como Web Services y los tres frontends como Static Sites. Antes de desplegar:

1. Crea/configura PostgreSQL y asigna un `DATABASE_URL` independiente a cada backend.
2. Completa las variables `sync: false` de `render.yaml`; genera secretos propios y define los dominios públicos en `CORS_ALLOWED_ORIGINS` (Django/FastAPI) o `CORS_ORIGIN` (NestJS).
3. Configura en cada frontend la URL pública de su API mediante `NG_APP_API_BASE_URL` o `VITE_API_BASE_URL`.
4. Actualiza los marcadores de las URLs de demo cuando Render asigne los dominios.

Los backends mantienen habilitado su origen local asignado y combinan esa lista con los orígenes de producción configurados en el entorno.

## Ingeniería guiada por IA

Las **9 skills personalizadas** de este monorepo se publican como paquete independiente en [`devsys-code/ai-skills`](https://github.com/devsys-code/ai-skills) (instalables con `npx skills add devsys-code/ai-skills`) y se mantienen versionadas en [`.agents/skills/`](.agents/skills/) como fuente de verdad para tareas repetibles de CRUD, exportación, formato y sincronización documental.

Las **38 skills de terceros** usadas como apoyo durante el desarrollo no se redistribuyen en Git: su origen exacto y comandos de reinstalación están documentados en [`docs/skills.md`](docs/skills.md) y [`skills-lock.json`](skills-lock.json).

El [`AGENTS.md`](AGENTS.md) raíz describe la estructura y las reglas compartidas; cada subproyecto tiene su propio `AGENTS.md` con patrones y comandos específicos. Esta combinación mantiene funcionalidad y contratos en paridad entre Django/Angular, NestJS/React y FastAPI/Vue.

`.grok/` contiene enlaces locales a las skills, pero no es una segunda copia versionada.
