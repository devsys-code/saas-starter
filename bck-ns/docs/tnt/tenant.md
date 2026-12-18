# Entidad `tenant` (`/api/tenant`)

- Tabla: `tnt_tenant`
- Campos: `id`, `name`, `slug` (unique), `country_code` (`varchar(2)`, default `US`), `reference_currency_id` (`FK -> fin_currency.id`), `currency_id` (`FK -> fin_currency.id`), `is_active`, `created_at`, `updated_at`, `deleted_at`.
- `POST /api/tenant/create`: público, crea `Tenant` + `User` (`admin`) + `Person` en una transacción sin emitir `access_token`. Si no se envían monedas, resuelve por defecto según `country_code` (`ES` -> `EUR/EUR`, `VE` -> `USD/VES`, `US` -> `USD/USD`).
