from rest_framework.exceptions import ValidationError

from apps.fin.cur.models import Currency


def resolve_base_currency() -> Currency:
    """Return the active base Currency or raise ValidationError if missing."""
    base = Currency.objects.filter(is_base=True, is_active=True).first()
    if base is None:
        raise ValidationError("No active base currency configured")
    return base


def validate_subscription_currency(currency: Currency | None) -> None:
    """Ensure the given currency permits subscriptions and payments."""
    if currency is not None and not currency.allows_subscription:
        raise ValidationError(f"Currency {currency.code} is not allowed for subscriptions or payments")
