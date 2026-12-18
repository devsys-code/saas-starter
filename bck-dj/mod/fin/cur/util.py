from rest_framework.exceptions import ValidationError

from mod.fin.cur.models import Currency


def validate_active_currency(currency: Currency | None, field_name: str = 'currency_id', require_subscription: bool = False) -> Currency:
  if currency is None or not currency.is_active:
    raise ValidationError({field_name: ['not found or inactive.']})
  if require_subscription and not currency.allows_subscription:
    raise ValidationError({field_name: ['currency does not allow subscriptions or payments.']})
  return currency
