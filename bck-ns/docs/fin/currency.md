# Entidad `currency` (`/api/currency`)

- Tabla: `fin_currency`
- Campos: `id`, `code` (unique, max 10), `name` (max 80), `symbol` (max 10), `decimals` (int, default 2), `is_base` (bool), `allows_subscription` (bool), `is_active`, `created_at`, `updated_at`, `deleted_at`.
- Lectura: `tenant`, `admin`, `member`, `viewer`. Escritura (`create`, `update`, `delete`, `restore`): solo `tenant`.
