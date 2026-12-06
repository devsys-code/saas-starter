# Modelo Entidad-Relación (ER)

Modelo de datos sencillo y en **singular** diseñado para ser implementado en **NestJS** (compatible con TypeORM / Prisma) bajo una arquitectura multi-tenant con borrado lógico (*soft delete*).

---

## 1. Diagrama Entidad-Relación

```mermaid
erDiagram
    tenant ||--|| subscription : "tiene"
    subscription ||--o{ payment : "registra"
    tenant ||--o{ user : "agrupa"
    tenant ||--o{ task : "contiene"
    user ||--|| person : "tiene"
    user ||--o{ task : "tiene asignadas"

    tenant {
        uuid id PK
        varchar name
        varchar slug UK
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    subscription {
        uuid id PK
        uuid tenant_id FK, UK
        varchar plan_name
        varchar status
        timestamptz start_date
        timestamptz end_date
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    payment {
        uuid id PK
        uuid subscription_id FK
        decimal amount
        varchar currency
        varchar status
        timestamptz paid_at
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    person {
        uuid id PK
        uuid user_id FK
        varchar first_name
        varchar last_name
        varchar phone
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    user {
        uuid id PK
        uuid tenant_id FK
        varchar email
        varchar password
        varchar role
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }

    task {
        uuid id PK
        uuid tenant_id FK
        uuid user_id FK
        varchar title
        text description
        varchar status
        timestamptz due_date
        boolean is_active
        timestamptz created_at
        timestamptz updated_at
        timestamptz deleted_at
    }
```

---

## 2. Resumen de Relaciones

| Relación | Cardinalidad | Descripción |
| :--- | :---: | :--- |
| `tenant` ↔ `subscription` | `1 : 1` | Cada tenant tiene una única suscripción actual. |
| `subscription` → `payment` | `1 : N` | Una suscripción registra el historial de múltiples pagos o renovaciones. |
| `tenant` → `user` | `1 : N` | Un tenant agrupa múltiples usuarios. |
| `tenant` → `task` | `1 : N` | Un tenant contiene múltiples tareas aisladas por organización. |
| `user` ↔ `person` | `1 : 1` | Cada persona está vinculada a un único usuario mediante `user_id`. |
| `user` → `task` | `1 : N` | Un usuario puede tener múltiples tareas asignadas (opcional si la tarea aún no tiene responsable). |

---

## 3. Documentación de Atributos

### Campos Base Comunes (Todas las entidades)

Todas las entidades incluyen los siguientes campos de auditoría e identificación:

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL`, `DEFAULT gen_random_uuid()` | Identificador único universal de la entidad. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si el registro está habilitado o activo. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL`, `DEFAULT now()` | Fecha y hora de creación del registro. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL`, `DEFAULT now()` | Fecha y hora de la última actualización del registro. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha y hora de eliminación lógica (*soft delete*). `NULL` si está activo. |

---

### 3.1. Entidad `tenant`

Representa la organización, empresa o espacio de trabajo (inquilino).

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único del tenant. |
| `name` | `varchar(120)` / `string` | `NOT NULL` | Nombre comercial o visible del tenant. |
| `slug` | `varchar(80)` / `string` | `UNIQUE`, `NOT NULL` | Identificador amigable para URLs o subdominios. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si el tenant está habilitado en el sistema. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

### 3.2. Entidad `subscription`

Representa el plan o suscripción contratada por un `tenant`.

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único de la suscripción. |
| `tenant_id` | `uuid` / `string` | `FK -> tenant.id`, `UNIQUE`, `NOT NULL` | Tenant al que pertenece la suscripción. |
| `plan_name` | `varchar(50)` / `string` | `NOT NULL` | Nombre del plan (ej. `free`, `basic`, `pro`). |
| `status` | `varchar(30)` / `string` | `NOT NULL`, `DEFAULT 'green'` | Estado por color: `green` (al día), `yellow` (en prueba / por vencer), `red` (impaga / vencida). |
| `start_date` | `timestamptz` / `Date` | `NOT NULL` | Fecha de inicio de vigencia de la suscripción. |
| `end_date` | `timestamptz` / `Date` | `NULL` | Fecha de vencimiento o fin de la suscripción. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si la suscripción está habilitada. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

### 3.3. Entidad `person`

Representa los datos personales básicos de un individuo, vinculados a su cuenta de `user`.

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único de la persona. |
| `user_id` | `uuid` / `string` | `FK -> user.id`, `UNIQUE`, `NOT NULL` | Usuario al que pertenecen los datos personales. |
| `first_name` | `varchar(80)` / `string` | `NOT NULL` | Nombre(s) de la persona. |
| `last_name` | `varchar(80)` / `string` | `NOT NULL` | Apellido(s) de la persona. |
| `phone` | `varchar(30)` / `string` | `NULL` | Número de teléfono de contacto. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si el registro de la persona está activo. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

### 3.4. Entidad `user`

Representa la cuenta de acceso de un usuario dentro de un `tenant`.

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único del usuario. |
| `tenant_id` | `uuid` / `string` | `FK -> tenant.id`, `NOT NULL` | Tenant al que pertenece el usuario. |
| `email` | `varchar(150)` / `string` | `NOT NULL` | Correo electrónico para inicio de sesión (único por tenant). |
| `password` | `varchar(255)` / `string` | `NOT NULL` | Contraseña almacenada de forma cifrada (hash). |
| `role` | `varchar(30)` / `string` | `NOT NULL`, `DEFAULT 'member'` | Rol del usuario (`tenant`, `admin`, `member`, `viewer`). |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si la cuenta puede iniciar sesión. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

### 3.5. Entidad `task`

Representa una tarea operativa dentro de un `tenant`.

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único de la tarea. |
| `tenant_id` | `uuid` / `string` | `FK -> tenant.id`, `NOT NULL` | Tenant dueño de la tarea. |
| `user_id` | `uuid` / `string` | `FK -> user.id`, `NULL` | Usuario asignado como responsable de la tarea. |
| `title` | `varchar(150)` / `string` | `NOT NULL` | Título corto de la tarea. |
| `description` | `text` / `string` | `NULL` | Detalle o notas adicionales de la tarea. |
| `status` | `varchar(30)` / `string` | `NOT NULL`, `DEFAULT 'yellow'` | Estado por color: `yellow` (pendiente / en progreso), `green` (completada), `red` (atrasada / bloqueada). |
| `due_date` | `timestamptz` / `Date` | `NULL` | Fecha límite de entrega o vencimiento. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si la tarea está habilitada/activa. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

### 3.6. Entidad `payment`

Representa el historial de pagos o renovaciones asociados a una `subscription`.

| Atributo | Tipo SQL / TS | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `uuid` / `string` | `PK`, `NOT NULL` | Identificador único del pago. |
| `subscription_id` | `uuid` / `string` | `FK -> subscription.id`, `NOT NULL` | Suscripción a la que corresponde el pago. |
| `amount` | `decimal(10,2)` / `number` | `NOT NULL` | Monto pagado. |
| `currency` | `varchar(10)` / `string` | `NOT NULL`, `DEFAULT 'USD'` | Moneda del pago (ej. `USD`, `EUR`). |
| `status` | `varchar(30)` / `string` | `NOT NULL`, `DEFAULT 'green'` | Estado por color: `green` (pagado), `yellow` (pendiente), `red` (fallido/reembolsado). |
| `paid_at` | `timestamptz` / `Date` | `NULL` | Fecha y hora en que se confirmó el pago. |
| `is_active` | `boolean` / `boolean` | `NOT NULL`, `DEFAULT true` | Indica si el registro del pago está activo. |
| `created_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de creación. |
| `updated_at` | `timestamptz` / `Date` | `NOT NULL` | Fecha de última modificación. |
| `deleted_at` | `timestamptz` / `Date` | `NULL` | Fecha de borrado lógico. |

---

## 4. Nota de Implementación para NestJS (TypeORM)

Para evitar duplicar `id`, `is_active`, `created_at`, `updated_at` y `deleted_at` en cada entidad, se recomienda crear una clase abstracta base y heredarla en `Tenant`, `Subscription`, `Payment`, `Person`, `User` y `Task`, especificando siempre el nombre de tabla en singular (`@Entity('tenant')`, `@Entity('subscription')`, `@Entity('payment')`, etc.):

```typescript
import {
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
} from 'typeorm';

export abstract class BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true })
  deleted_at: Date | null;
}
```

---

## 5. Flujo CRUD, Visualización de Eliminados y Restore

Todas las entidades soportan el ciclo `list`, `detail`, `create`, `update`, `delete` y `restore`, sincronizando `is_active` con `deleted_at`.

**Regla general en los endpoints:** por defecto todos los endpoints trabajan con `is_active = true` (registros activos / no eliminados). Si se pasa el parámetro `is_active=false` (ej. `GET /tenant?is_active=false`), la consulta incluye registros con borrado lógico (`withDeleted: true`) para visualizar los eliminados.

| Operación | Comportamiento en BD | Cómo consultarlo en TypeORM |
| :--- | :--- | :--- |
| `list` (por defecto: `is_active=true`) | `is_active = true` y `deleted_at IS NULL` | `repo.find({ where: { is_active: true } })` |
| `list` (`is_active=false`) | `is_active = false` y `deleted_at IS NOT NULL` | `repo.find({ withDeleted: true, where: { is_active: false } })` |
| `detail` (por defecto: `is_active=true`) | Busca por `id` con `is_active = true` | `repo.findOne({ where: { id, is_active: true } })` |
| `detail` (`is_active=false`) | Busca por `id` entre los eliminados | `repo.findOne({ withDeleted: true, where: { id, is_active: false } })` |
| `create` | `is_active = true`, `deleted_at = NULL` | `repo.save(...)` |
| `update` | Actualiza atributos y `updated_at` | `repo.update(id, dto)` |
| `delete` | `is_active = false` y asigna `deleted_at = now()` | `repo.update(id, { is_active: false })` + `repo.softDelete(id)` |
| `restore` | `is_active = true` y limpia `deleted_at = NULL` | `repo.restore(id)` + `repo.update(id, { is_active: true })` |

> **Regla de negocio (`tenant` / `subscription`):** cuando una empresa no paga, se ejecuta el mismo flujo de `delete` (`is_active = false` y `deleted_at = now()`), quedando como eliminada lógicamente. Al confirmarse el pago —o si un usuario autorizado ejecuta `restore` manualmente— vuelve a `is_active = true` y `deleted_at = NULL`.

---

## 6. Validación de Roles y Estados (`status`)

### 6.1. Validación de Roles (`user.role`)

Todos los endpoints en NestJS deben validar el rol del usuario autenticado (mediante `RolesGuard` y el decorador `@Roles(...)`) y su pertenencia al `tenant`:

| Rol | Alcance y Permisos |
| :--- | :--- |
| `tenant` | Acceso global: gestiona todos los `tenant`, `subscription` y `payment` (incluyendo `delete`, `restore` y consultas con `is_active=false`). |
| `admin` | Administrador de su propio `tenant`: gestiona `user`, `person` y `task` de su empresa, incluyendo `delete`, `restore` y `is_active=false`. |
| `member` | Acceso operativo dentro de su `tenant`: crea, lista y actualiza sus `task` asignadas y su perfil `person`. No tiene permiso para `delete`, `restore` ni ver `is_active=false`. |
| `viewer` | Solo lectura dentro de su `tenant`: únicamente consulta `list` y `detail` con `is_active=true`. No puede crear, editar, eliminar ni restaurar. |

### 6.2. Convención de Estados (`status`)

Tanto `subscription.status`, `payment.status` como `task.status` utilizan colores tipo bandera/semáforo en inglés para mantener un estándar visual simple y uniforme:

| Color (`status`) | En `subscription` | En `payment` | En `task` |
| :--- | :--- | :--- | :--- |
| `green` | Suscripción pagada y al día (por defecto). | Pago confirmado (por defecto). | Tarea completada. |
| `yellow` | En período de prueba (*trial*) o próxima a vencer. | Pago pendiente o en proceso. | Tarea pendiente o en progreso (por defecto). |
| `red` | Pago vencido, cancelada o suspendida. | Pago fallido o reembolsado. | Tarea atrasada o bloqueada. |

