# API Django

La misma API que NestJS, escrita con Django 6.1 para poder desplegarla aparte y contra su propia base.

## Para qué existe

Demuestra que el contrato (rutas, JSON, roles, aislamiento y las correcciones de seguridad) no depende del framework. React o Angular cambian solo la URL base.

## Stack

| Pieza | Versión fijada |
| :--- | :--- |
| Python | 3.13 (`.python-version`) |
| Django | 6.1.4 |
| Django REST Framework | 3.18.3 |
| drf-spectacular | 0.30.0 (Swagger en `/api`) |
| SimpleJWT | 5.5.1, firmado con `JWT_SECRET` |
| PostgreSQL | `psycopg` 3, extensión `pg_trgm` |
| Servidor | gunicorn + WhiteNoise |

Argon2 es el hasher principal y PBKDF2 el de respaldo. En tests se usa MD5 para ir rápido.

## Estructura

```text
config/                 settings, urls, wsgi
apps/utl/               BaseModel, CrudMixin, filtros, errores, paginación
apps/uth/uth/           JWT, refresh en tablas propias, throttling
apps/tnt/{tnt,sub,pay}/ tenant, suscripción, pago
apps/usr/{usr,per}/     usuario y persona
apps/tsk/tsk/           tareas
apps/sed/sed/           seed y reset
```

`CrudMixin` va **primero** en las bases del viewset. El detalle se llama `retrieve` por dentro (DRF reserva el nombre `detail`) y la URL sigue siendo `GET /x/detail/:id`.

## Auth, roles y aislamiento

Igual que NestJS. El queryset de quien no es `tenant` termina en `.filter(tenant_id=usuario.tenant_id)` (en persona, `user__tenant_id`; en pago, `subscription__tenant_id`). Otra fila es 404. El rol se lee de la base en cada request.

Login: 10 peticiones por minuto por IP. Refresh: 30. Contraseña máxima 128. Email desconocido y clave mala cuestan un verify y responden `Invalid email or password`. Seed y reset responden 404 si `ENABLE_SEED` no es `true`.

Sin parámetros de orden: `created_at DESC`, desempate `id DESC`.

Errores: `{statusCode, message, errorCode, path, timestamp}`. Listados: `{count, page, size, next, previous, first, last, results}` con números de página, no URLs.

## Diagrama entidad-relación

```mermaid
erDiagram
  TENANT ||--o| SUBSCRIPTION : tiene
  TENANT ||--o{ USER : emplea
  TENANT ||--o{ TASK : contiene
  SUBSCRIPTION ||--o{ PAYMENT : cobra
  USER ||--o| PERSON : perfil
  USER ||--o{ TASK : asignada
  USER ||--o{ REFRESH_TOKEN : sesion

  TENANT {
    uuid id PK
    string slug UK
    bool is_active
    timestamptz deleted_at
  }
  USER {
    uuid id PK
    uuid tenant_id FK
    string email
    string role
  }
  PERSON {
    uuid id PK
    uuid user_id UK
  }
  TASK {
    uuid id PK
    uuid tenant_id FK
    uuid user_id FK
  }
  SUBSCRIPTION {
    uuid id PK
    uuid tenant_id UK
  }
  PAYMENT {
    uuid id PK
    uuid subscription_id FK
    decimal amount
  }
  REFRESH_TOKEN {
    char id PK
    string family_id
    timestamptz used_at
  }
```

## Casos de uso por rol

```mermaid
flowchart TB
  super[Rol tenant] --> todo[Ve y escribe todas las entidades]
  super --> seed[POST /reset con ENABLE_SEED]
  admin[Rol admin] --> users[Usuarios de su tenant, nunca el rol tenant]
  admin --> soft[Soft-delete y restore]
  member[Rol member] --> write[Crea y edita personas y tareas]
  viewer[Rol viewer] --> read[Solo GET]
```

## Secuencia de refresh

```mermaid
sequenceDiagram
  participant C as Cliente
  participant API as Django
  participant DB as PostgreSQL
  C->>API: POST /auth/refresh
  API->>API: SimpleJWT verifica la firma
  API->>DB: hash SHA-256 del token
  alt replay o familia revocada
    API-->>C: 401
  else rotación
    API->>DB: used_at y token nuevo de la misma familia
    API-->>C: accessToken refreshToken expiresIn
  end
```

## Flujo de una petición

```mermaid
flowchart TD
  R[Request] --> H{GET /health?}
  H -->|sí| OK[200 sin base]
  H -->|no| J[JwtAuthentication lee el usuario]
  J --> P[AppPermission según policies]
  P --> Q[Filtros solo en list]
  Q --> S[scope tenant al final]
  S --> O[order_by o created_at DESC, id DESC]
  O --> Out[JSON]
```

## Variables de entorno

Ver `.env.example`. En producción el proceso no arranca si faltan `SECRET_KEY` (50+) o `JWT_SECRET` (32+), o si `ALLOWED_HOSTS` está vacío. `DEBUG=true` solo admite valores de desarrollo.

| Variable | Notas |
| :--- | :--- |
| `DATABASE_URL` | Cadena directa de Neon, `sslmode=require`. No es la de NestJS. |
| `SECRET_KEY` | Cargarla a mano. `generateValue` de Render se queda corto. |
| `JWT_SECRET` | Distinta de `SECRET_KEY`. Render puede generarla. |
| `CORS_ORIGIN` | URL del sitio estático, sin barra final. |
| `ALLOWED_HOSTS` | En el blueprint: `.onrender.com`. |
| `ENABLE_SEED` | Dejarlo en `false` fuera de la carga inicial. |

## Local

```bash
python3.13 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env   # completar DATABASE_URL, SECRET_KEY, JWT_SECRET
python manage.py migrate
python manage.py runserver 0.0.0.0:8000
```

Hace falta la extensión `pg_trgm` (la migración inicial la crea). Swagger: http://localhost:8000/api . Salud: http://localhost:8000/health .

## Tests

```bash
ruff check apps config tests
pytest
DEBUG=false SECRET_KEY=... JWT_SECRET=... ALLOWED_HOSTS=localhost \
  DATABASE_URL=postgresql://... python manage.py check --deploy
```

`pytest` corre sobre PostgreSQL (no SQLite): aislamiento de las seis rutas, matriz de roles, filtros, paginación, orden por defecto, formas de error, tope de contraseña, login uniforme, replay de refresh, seed, `makemigrations --check` y `spectacular --validate --fail-on-warn`.

## Render

Servicio `saas-starter-django`. Build: `pip install -r requirements.txt && python manage.py collectstatic --noinput && python manage.py migrate --noinput`. Start: `gunicorn config.wsgi --bind 0.0.0.0:$PORT`. Healthcheck: `/health` (exento de la redirección HTTPS interna, porque el proxy de Render habla HTTP).

Demo: _pendiente de desplegar_.

## Modelo entidad-relación completo

El modelo de datos detallado (diagrama ER, relaciones, atributos, reglas de negocio, roles y estados) está en [MODELO-ER.md](../MODELO-ER.md).
