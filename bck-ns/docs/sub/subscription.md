# Entidad `subscription` (`/api/subscription`)

- Tabla: `sub_subscription`
- Campos: `id`, `tenant_id` (`FK -> tnt_tenant.id`, unique 1:1), `currency_id` (`FK -> fin_currency.id`, `allows_subscription=true`), `plan_name` (`varchar(50)`), `amount` (`decimal(10,2)`), `status` (`red` | `yellow` | `green`), `start_date`, `end_date`, `is_active`, `created_at`, `updated_at`, `deleted_at`.
- Scope multi-tenant por `tenant_id`.
