# Entidad `exchange_rate` (`/api/exchange-rate`)

- Tabla: `fin_exchange_rate`
- Campos: `id`, `from_currency_id` (`FK -> fin_currency.id`), `to_currency_id` (`FK -> fin_currency.id`), `rate` (`decimal(18,6)`), `effective_at` (`timestamptz`), `source` (`varchar(50)`, nullable), `is_active`, `created_at`, `updated_at`, `deleted_at`.
- Validaciones: `from_currency_id != to_currency_id`, ambas monedas activas, `rate > 0`.
