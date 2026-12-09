from rest_framework import serializers

from apps.fin.cur.models import Currency
from apps.utl.exceptions import Conflict
from apps.utl.serializers import StrictModelSerializer


class CurrencySerializer(StrictModelSerializer):
    decimals = serializers.IntegerField(min_value=0, max_value=6, required=False, default=2)
    is_base = serializers.BooleanField(required=False, default=False)
    allows_subscription = serializers.BooleanField(required=False, default=True)

    class Meta:
        model = Currency
        fields = [
            "id",
            "code",
            "name",
            "symbol",
            "decimals",
            "is_base",
            "allows_subscription",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]

    def validate(self, attrs):
        if "code" in attrs and isinstance(attrs["code"], str):
            attrs["code"] = attrs["code"].strip().upper()
        if attrs.get("is_base") is True:
            qs = Currency.objects.filter(is_base=True, is_active=True)
            if self.instance is not None:
                qs = qs.exclude(id=self.instance.id)
            if qs.exists():
                raise Conflict("Only one active base currency is allowed")
        return attrs
