from decimal import Decimal

from django.utils import timezone
from rest_framework.exceptions import NotFound

from apps.fin.fxr.models import ExchangeRate


def resolve_latest_exchange_rate(
    from_currency_id: str,
    to_currency_id: str,
    at=None,
) -> ExchangeRate | dict:
    """Resolve the most recent active exchange rate for a currency pair at `at`."""
    effective_at = at or timezone.now()
    if str(from_currency_id) == str(to_currency_id):
        iso = effective_at.isoformat()
        return {
            "id": str(from_currency_id),
            "from_currency_id": str(from_currency_id),
            "to_currency_id": str(to_currency_id),
            "rate": Decimal("1.000000"),
            "effective_at": iso,
            "source": "identity",
            "is_active": True,
            "created_at": iso,
            "updated_at": iso,
            "deleted_at": None,
        }

    rate = (
        ExchangeRate.objects.filter(
            from_currency_id=from_currency_id,
            to_currency_id=to_currency_id,
            is_active=True,
            effective_at__lte=effective_at,
        )
        .order_by("-effective_at")
        .first()
    )
    if rate is None:
        raise NotFound("No active exchange rate found for the pair")
    return rate
