from decimal import Decimal

from rest_framework import serializers

from apps.fin.cur.models import Currency
from apps.fin.fxr.models import ExchangeRate
from apps.utl.serializers import DateAsDateTimeField, StrictModelSerializer


class ExchangeRateSerializer(StrictModelSerializer):
    from_currency_id = serializers.PrimaryKeyRelatedField(
        source="from_currency",
        queryset=Currency.objects.filter(is_active=True),
    )
    to_currency_id = serializers.PrimaryKeyRelatedField(
        source="to_currency",
        queryset=Currency.objects.filter(is_active=True),
    )
    rate = serializers.DecimalField(max_digits=18, decimal_places=6, min_value=Decimal("0.000001"))
    effective_at = DateAsDateTimeField()
    source = serializers.CharField(max_length=50, required=False, allow_null=True, allow_blank=False)

    class Meta:
        model = ExchangeRate
        fields = [
            "id",
            "from_currency_id",
            "to_currency_id",
            "rate",
            "effective_at",
            "source",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]

    def validate(self, attrs):
        from_cur = attrs.get("from_currency") or (self.instance.from_currency if self.instance else None)
        to_cur = attrs.get("to_currency") or (self.instance.to_currency if self.instance else None)
        if from_cur and to_cur and from_cur.id == to_cur.id:
            raise serializers.ValidationError("from_currency_id and to_currency_id must be different")
        return attrs
