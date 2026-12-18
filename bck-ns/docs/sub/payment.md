# Entidad `payment` (`/api/payment`)

- Tabla: `sub_payment`
- Campos: `id`, `subscription_id` (`FK -> sub_subscription.id`), `currency_id` (`FK -> fin_currency.id`, `allows_subscription=true`), `amount` (`decimal(10,2)`), `exchange_rate` (`decimal(18,6)`), `base_amount` (`decimal(10,2)`), `status` (`red` | `yellow` | `green`), `paid_at`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
- Scope multi-tenant por `subscription.tenant_id`. Calcula `base_amount = amount * exchange_rate` si no se envía.
