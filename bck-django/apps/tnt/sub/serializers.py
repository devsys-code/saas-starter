from django.utils import timezone
from rest_framework import serializers

from apps.fin.cur.models import Currency
from apps.fin.cur.services import resolve_base_currency, validate_subscription_currency
from apps.tnt.sub.models import Subscription
from apps.utl.choices import TrafficStatus
from apps.utl.serializers import DateAsDateTimeField, StrictModelSerializer


class SubscriptionSerializer(StrictModelSerializer):
    currency_id = serializers.PrimaryKeyRelatedField(
        source="currency",
        queryset=Currency.objects.filter(is_active=True),
        required=False,
    )
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0, required=False, default=0)
    start_date = DateAsDateTimeField(required=False)
    end_date = DateAsDateTimeField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=TrafficStatus.choices, required=False, default=TrafficStatus.GREEN)

    class Meta:
        model = Subscription
        fields = [
            "id",
            "tenant_id",
            "currency_id",
            "plan_name",
            "amount",
            "status",
            "start_date",
            "end_date",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]
        extra_kwargs = {"plan_name": {"max_length": 50}}

    def validate(self, attrs):
        if self.instance is None and "start_date" not in attrs:
            attrs["start_date"] = timezone.now()
        if self.instance is None and "currency" not in attrs:
            attrs["currency"] = resolve_base_currency()
        validate_subscription_currency(attrs.get("currency"))
        return attrs
