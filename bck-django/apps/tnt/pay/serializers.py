from decimal import Decimal

from rest_framework import serializers

from apps.fin.cur.models import Currency
from apps.fin.cur.services import resolve_base_currency, validate_subscription_currency
from apps.fin.fxr.services import resolve_latest_exchange_rate
from apps.tnt.pay.models import Payment
from apps.tnt.sub.models import Subscription
from apps.utl.choices import TrafficStatus
from apps.utl.serializers import DateAsDateTimeField, StrictModelSerializer


class PaymentSerializer(StrictModelSerializer):
    subscription_id = serializers.PrimaryKeyRelatedField(
        source="subscription",
        queryset=Subscription.objects.all(),
    )
    currency_id = serializers.PrimaryKeyRelatedField(
        source="currency",
        queryset=Currency.objects.filter(is_active=True),
        required=False,
    )
    paid_at = DateAsDateTimeField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=TrafficStatus.choices, required=False, default=TrafficStatus.GREEN)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0)
    exchange_rate = serializers.DecimalField(
        max_digits=18,
        decimal_places=6,
        min_value=Decimal("0.000001"),
        required=False,
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "subscription_id",
            "currency_id",
            "amount",
            "exchange_rate",
            "base_amount",
            "status",
            "paid_at",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "base_amount", "created_at", "updated_at", "deleted_at"]

    def validate(self, attrs):
        base = resolve_base_currency()
        if self.instance is None and "currency" not in attrs:
            attrs["currency"] = base

        currency = attrs.get("currency") or (self.instance.currency if self.instance else None)
        validate_subscription_currency(currency)

        if self.instance is None:
            if "exchange_rate" not in attrs:
                resolved = resolve_latest_exchange_rate(
                    str(currency.id),
                    str(base.id),
                    attrs.get("paid_at"),
                )
                attrs["exchange_rate"] = resolved["rate"] if isinstance(resolved, dict) else resolved.rate
            amount = Decimal(attrs["amount"])
            rate = Decimal(attrs["exchange_rate"])
            attrs["base_amount"] = (amount * rate).quantize(Decimal("0.01"))
        elif "amount" in attrs or "exchange_rate" in attrs:
            amount = Decimal(attrs.get("amount", self.instance.amount))
            rate = Decimal(attrs.get("exchange_rate", self.instance.exchange_rate))
            attrs["base_amount"] = (amount * rate).quantize(Decimal("0.01"))
        return attrs
