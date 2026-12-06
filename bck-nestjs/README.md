# API NestJS

Backend de referencia del SaaS Starter. Expone el contrato que también implementa Django y que consumen React y Angular.

## Para qué existe

Un solo proceso atiende autenticación, el CRUD de seis entidades y el seed de demostración. La autorización no vive en el cliente: cada petición vuelve a leer el usuario y el tenant en PostgreSQL, y el alcance por tenant se aplica al final del `where` para que ningún filtro lo pise.

## Stack

| Pieza | Versión |
| :--- | :--- |
| Node.js | 24 en Render (`NODE_VERSION`) |
| NestJS | 12 |
| Fastify | adaptador de `@nestjs/platform-fastify` |
| Prisma | 7 |
| PostgreSQL | Neon en producción, local en desarrollo |
| OpenAPI | Swagger UI en `/api` |

## Estructura

```text
src/main.ts                 arranque, CORS, ValidationPipe, Swagger
src/utl/                    CRUD, filtros, orden, paginación, errores
src/mod/uth/uth/            login, refresh en PostgreSQL, políticas
src/mod/tnt/{tnt,sub,pay}/  tenant, suscripción, pago
src/mod/usr/{usr,per}/      usuario y persona
src/mod/tsk/tsk/            tareas
src/mod/sed/sed/            seed y reset
prisma/                     esquema y migraciones (incluye pg_trgm)
```

## Capas

1. **Controlador.** Seis rutas fijas por entidad. La política (`tenantOnly`, `adminOnly`, `write`, `read`) está en el decorador. Sin política, la acción no existe.
2. **Servicio CRUD.** Arma el `where`, ordena y pagina. `tenant_id` del cuerpo se ignora para quien no es superadmin y se fuerza el del token.
3. **Prisma.** El cliente tipado vive en `generated/` (no se versiona). Los errores de unicidad pasan a 409 y las FK inválidas a 400.

## Auth, roles y aislamiento

Roles: `tenant` (superadmin global) > `admin` > `member` > `viewer`.

| Acción | Política |
| :--- | :--- |
| Listar y detalle de usuarios, personas y tareas | `read` (todos) |
| Crear y editar personas y tareas | `write` (tenant, admin, member) |
| Borrar y restaurar personas y tareas; escribir usuarios | `adminOnly` |
| Tenant, suscripción y pago | `tenantOnly` |

Un admin no ve ni modifica usuarios con rol `tenant`. Un `user_id` de otro tenant en una tarea o persona responde 400. La fila de otro tenant en detalle, update, delete o restore responde **404**, no 403. Un tenant suspendido (`is_active` falso o `deleted_at` puesto) no inicia sesión, salvo el rol global `tenant`.

El access token dura 15 minutos. El refresh rota y queda en `refresh_token`; reutilizarlo revoca la familia y responde 401. La contraseña se corta a 128 caracteres antes de hashearla. Login desconocido y contraseña mala responden igual.

Sin `order_by` ni `order_dir` el listado es `created_at DESC, id DESC`.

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
  REFRESH_TOKEN_FAMILY_REVOKED ||--o{ REFRESH_TOKEN : familia

  TENANT {
    uuid id PK
    string name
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
    uuid user_id FK UK
  }
  TASK {
    uuid id PK
    uuid tenant_id FK
    uuid user_id FK
    string status
  }
  SUBSCRIPTION {
    uuid id PK
    uuid tenant_id FK UK
    string status
  }
  PAYMENT {
    uuid id PK
    uuid subscription_id FK
    decimal amount
  }
  REFRESH_TOKEN {
    string id PK
    string family_id
    uuid user_id FK
    timestamptz used_at
  }
```

## Casos de uso por rol

```mermaid
flowchart LR
  subgraph tenantRole [tenant]
    T1[CRUD de tenants]
    T2[Suscripciones y pagos]
    T3[Asignar rol tenant]
    T4[POST /reset si ENABLE_SEED]
  end
  subgraph adminRole [admin]
    A1[CRUD de usuarios de su tenant]
    A2[Borrar y restaurar personas y tareas]
    A3[No ve al superadmin]
  end
  subgraph memberRole [member]
    M1[Crear y editar personas y tareas]
    M2[Solo lectura de usuarios]
  end
  subgraph viewerRole [viewer]
    V1[Listar y ver detalle]
  end
```

## Secuencia de refresh

```mermaid
sequenceDiagram
  participant C as Cliente
  participant API as NestJS
  participant DB as PostgreSQL
  C->>API: POST /auth/refresh {refresh_token}
  API->>DB: busca hash y familia
  alt ya usado o familia revocada
    API->>DB: revoca la familia
    API-->>C: 401
  else vigente
    API->>DB: marca used_at y guarda el nuevo
    API-->>C: accessToken, refreshToken, expiresIn
  end
```

## Flujo de una petición

```mermaid
flowchart TD
  A[HTTP] --> B{JWT válido y usuario activo?}
  B -->|no| Z[401]
  B -->|sí| C{Política del rol}
  C -->|no| Y[403]
  C -->|sí| D[Filtros y paginación]
  D --> E[Alcance tenant_id al final]
  E --> F[Orden created_at DESC, id DESC]
  F --> G[200 / 201 / 204]
```

## Variables de entorno

Copiar `.env.example` a `.env`. Nunca subir valores reales.

| Variable | Uso |
| :--- | :--- |
| `PORT` | Puerto HTTP. En Render lo inyecta la plataforma. |
| `DATABASE_URL` | PostgreSQL. En Render, `sync: false`. |
| `JWT_SECRET` | Mínimo 32 caracteres. Sin él el proceso no arranca. |
| `CORS_ORIGIN` | Orígenes separados por coma. Vacío solo en desarrollo. |
| `ENABLE_SEED` | `true` habilita `POST /seed` y `POST /reset`. |

## Local

```bash
npm ci
npm run db:generate
npm run db:deploy
npm run start:dev
```

Swagger: http://localhost:3000/api

## Tests

```bash
npm test
npm run build
npm run lint
```

`npm test` cubre el orden por defecto. `npm run build` exige `npm run db:generate` antes, porque el cliente Prisma no está en git.

## Render

Servicio `saas-starter-api`, `rootDir: bck-nestjs`, plan free, healthcheck `GET /`. La base es la Neon ya conectada a este servicio. Un push que no toque `bck-nestjs/` ni `render.yaml` no lo redespliega.

Demo: https://saas-starter-api-zykt.onrender.com

## Modelo entidad-relación completo

El modelo de datos detallado (diagrama ER, relaciones, atributos, reglas de negocio, roles y estados) está en [MODELO-ER.md](../MODELO-ER.md).
