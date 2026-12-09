# Usuarios de Prueba Generados (`POST /seed`)

> `POST /seed` y `POST /reset` solo existen con `ENABLE_SEED=true` en `bck/.env` (responden `404` si no). `/seed` solo funciona con la BD vacía; `/reset` exige un token del rol `tenant`. **Nunca** activar `ENABLE_SEED` en producción.

Documentación de los **300 usuarios** y **3 tenants** generados por [sed.service.ts](../bck/src/mod/sed/sed/sed.service.ts) en la base de datos `test_saas`.

## Contraseña Global

Todos los usuarios generados por el seed comparten la misma contraseña:

```text
pass123*
```

## Tenants Generados

| Tenant | Slug | `tenant_id` (UUID) | Plan | Usuarios |
| :--- | :--- | :--- | :--- | :--- |
| `Tenant 1` | `tenant-1` | `2c682bdf-3fe4-4812-978d-bd94fbe972b5` | `pro` | `100` |
| `Tenant 2` | `tenant-2` | `d1e3ebce-56c7-447d-9819-d9f6e555d2a2` | `basic` | `100` |
| `Tenant 3` | `tenant-3` | `04df27fd-a190-479c-b99b-4956abf0ebf8` | `basic` | `100` |

## Cuentas Recomendadas por Rol

| Rol | Correo | Contraseña | Tenant | Alcance |
| :--- | :--- | :--- | :--- | :--- |
| `tenant` | `user1@tenant1.com` | `pass123*` | `Tenant 1` | Acceso global a todos los tenants, suscripciones, pagos, usuarios, personas y tareas |
| `admin` | `user1@tenant2.com` | `pass123*` | `Tenant 2` | Administra usuarios, personas y tareas de `Tenant 2` |
| `admin` | `user1@tenant3.com` | `pass123*` | `Tenant 3` | Administra usuarios, personas y tareas de `Tenant 3` |
| `member` | `user2@tenant1.com` | `pass123*` | `Tenant 1` | Lectura y escritura en personas y tareas de `Tenant 1` |
| `member` | `user2@tenant2.com` | `pass123*` | `Tenant 2` | Lectura y escritura en personas y tareas de `Tenant 2` |
| `member` | `user2@tenant3.com` | `pass123*` | `Tenant 3` | Lectura y escritura en personas y tareas de `Tenant 3` |
| `viewer` | `user81@tenant1.com` | `pass123*` | `Tenant 1` | Solo lectura en usuarios, personas y tareas de `Tenant 1` |
| `viewer` | `user81@tenant2.com` | `pass123*` | `Tenant 2` | Solo lectura en usuarios, personas y tareas de `Tenant 2` |
| `viewer` | `user81@tenant3.com` | `pass123*` | `Tenant 3` | Solo lectura en usuarios, personas y tareas de `Tenant 3` |

## Regla Completa de Generación (`user{1..100}@tenant{1..3}.com`)

Cada tenant (`t = 1, 2, 3`) tiene `100` usuarios numerados del `1` al `100`:

| Tenant | Índices | Formato de correo | Rol | Cantidad |
| :--- | :--- | :--- | :--- | :--- |
| `Tenant 1` | `1` | `user1@tenant1.com` | `tenant` | `1` |
| `Tenant 1` | `2` – `80` | `user2@tenant1.com` … `user80@tenant1.com` | `member` | `79` |
| `Tenant 1` | `81` – `100` | `user81@tenant1.com` … `user100@tenant1.com` | `viewer` | `20` |
| `Tenant 2` | `1` | `user1@tenant2.com` | `admin` | `1` |
| `Tenant 2` | `2` – `80` | `user2@tenant2.com` … `user80@tenant2.com` | `member` | `79` |
| `Tenant 2` | `81` – `100` | `user81@tenant2.com` … `user100@tenant2.com` | `viewer` | `20` |
| `Tenant 3` | `1` | `user1@tenant3.com` | `admin` | `1` |
| `Tenant 3` | `2` – `80` | `user2@tenant3.com` … `user80@tenant3.com` | `member` | `79` |
| `Tenant 3` | `81` – `100` | `user81@tenant3.com` … `user100@tenant3.com` | `viewer` | `20` |
