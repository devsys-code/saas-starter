# Contratos API para Frontend (`frt/`)

Documentación de referencia de todas las entidades CRUD del backend (`bck/`) para su consumo desde el frontend (`axios`).

## 1. Configuración Base y Autenticación

- **Base URL**: `http://localhost:3000` (Swagger UI en `/api`)
- **Headers requeridos en rutas protegidas**:
  - `Authorization: Bearer <accessToken>`
  - `Content-Type: application/json` (en `POST` y `PATCH`)
- **Validación global (`ValidationPipe`)**: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true`. Cualquier propiedad no declarada en el DTO es rechazada con `400 Bad Request`.

### Endpoints de Autenticación (`/auth`)

| Método | Ruta | Acceso | Body | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/login` | Público | `{ email, password }` | Inicia sesión (`200`) y retorna tokens |
| `POST` | `/auth/refresh` | Público | `{ refresh_token }` | Renueva `accessToken` (`200`) |
| `POST` | `/auth/logout` | Público | `{ refresh_token }` | Invalida sesión (`204 No Content`) |
| `GET` | `/auth/me` | Autenticado | — | Retorna el `AuthUser` actual (`200`) |

## 2. Roles y Políticas (`AppPolicy`)

Roles definidos en `UserRole`: `'tenant' | 'admin' | 'member' | 'viewer'`.

| Política | Roles permitidos |
| :--- | :--- |
| `tenantOnly` | `tenant` |
| `adminOnly` | `tenant`, `admin` |
| `write` | `tenant`, `admin`, `member` |
| `read` | `tenant`, `admin`, `member`, `viewer` |

## 3. Enums Compartidos

```ts
export type UserRole = 'tenant' | 'admin' | 'member' | 'viewer';
export type TrafficStatus = 'green' | 'yellow' | 'red';
```

## 4. Paginación, Filtros Base y Errores

### Query Params Heredados (`BaseFilter` + `PaginationQueryDto`)

| Parámetro | Tipo | Default | Descripción |
| :--- | :--- | :--- | :--- |
| `page` | `number` (int 1..1000000) | `1` | Número de página |
| `size` | `number` (int >= 0) | `10` | Tamaño de página (`0` retorna todos los registros hasta un tope de `10000`, pensado para exportar; máx. `1000` paginado). `count` siempre es el total real, así que si `count > results.length` la exportación fue truncada |
| `id` | `string` (UUIDs) | — | Uno o varios UUIDs separados por coma (`?id=uuid1,uuid2`) |
| `is_active` | `boolean` | `true` | `true` activos, `false` eliminados (soft-delete) |
| `search` | `string` | — | Búsqueda case-insensitive (`contains`) sobre los `stringFields` de la entidad |
| `order_by` | `string` | `created_at` | Campo de ordenamiento (ver campos permitidos por entidad) |
| `order_dir` | `'asc' \| 'desc'` | `'asc'` | Dirección de ordenamiento |
| `created_at` | `string` (ISO date) | — | Coincidencia exacta por día UTC (`YYYY-MM-DD`) |
| `created_at_from` | `string` (ISO date) | — | Fecha de creación desde (`>=`) |
| `created_at_to` | `string` (ISO date) | — | Fecha de creación hasta (`<=`) |

### Respuesta Paginada (`PaginatedResult<T>`)

```json
{
  "count": 25,
  "page": 1,
  "size": 10,
  "next": 2,
  "previous": null,
  "first": 1,
  "last": 3,
  "results": []
}
```

### Respuesta de Error (`AllExceptionsFilter`)

```json
{
  "statusCode": 400,
  "message": "Validation error or message",
  "path": "/task/create",
  "timestamp": "2026-12-04T14:30:00.000Z"
}
```

### Reglas de aislamiento por tenant

- El rol `tenant` es el superadmin global: ve y modifica todos los tenants.
- `admin`, `member` y `viewer` solo ven y modifican registros de su propio `tenant_id`; un `tenant_id` enviado en body, query o headers se ignora o se reemplaza por el del usuario conectado.
- Las FK hacia `user` (`task.user_id`, `person.user_id`) deben pertenecer al mismo tenant; si no, `400 Invalid relation reference`.
- Solo el rol `tenant` puede asignar el rol `tenant`; los demás roles no ven ni modifican usuarios con rol `tenant` (`403` / `404`).
- Los usuarios de un tenant suspendido (inactivo o borrado) no pueden iniciar sesión y sus tokens dejan de funcionar (`401`).

Códigos HTTP comunes: `400` (validación / FK inválida / propiedad extra), `401` (no autenticado), `403` (rol sin permiso), `404` (registro no encontrado o fuera de scope), `409` (valor único duplicado).

## 5. Entidades Documentadas

| Entidad | Módulo | Archivo |
| :--- | :--- | :--- |
| `Tenant` | `tnt/tnt` | [tenant.md](./tenant.md) |
| `Subscription` | `tnt/sub` | [subscription.md](./subscription.md) |
| `Payment` | `tnt/pay` | [payment.md](./payment.md) |
| `Currency` | `fin/cur` | [currency.md](./currency.md) |
| `ExchangeRate` | `fin/fxr` | [exchange-rate.md](./exchange-rate.md) |
| `Task` | `tsk/tsk` | [task.md](./task.md) |
| `Person` | `usr/per` | [person.md](./person.md) |
| `User` | `usr/usr` | [user.md](./user.md) |
