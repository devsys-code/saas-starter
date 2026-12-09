from rest_framework import serializers

from apps.fin.cur.models import Currency
from apps.fin.cur.services import resolve_base_currency
from apps.tnt.tnt.models import Tenant
from apps.utl.serializers import StrictModelSerializer


class TenantSerializer(StrictModelSerializer):
    slug = serializers.RegexField(r"^[a-z0-9-]+$", max_length=80)
    country_code = serializers.RegexField(r"^[A-Za-z]{2}$", max_length=2, min_length=2, required=False, default="US")
    reference_currency_id = serializers.PrimaryKeyRelatedField(
        source="reference_currency",
        queryset=Currency.objects.filter(is_active=True),
        required=False,
    )
    currency_id = serializers.PrimaryKeyRelatedField(
        source="currency",
        queryset=Currency.objects.filter(is_active=True),
        required=False,
    )

    class Meta:
        model = Tenant
        fields = [
            "id",
            "name",
            "slug",
            "country_code",
            "reference_currency_id",
            "currency_id",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]
        extra_kwargs = {
            "name": {"max_length": 120},
        }

    def validate(self, attrs):
        if "country_code" in attrs and isinstance(attrs["country_code"], str):
            attrs["country_code"] = attrs["country_code"].strip().upper()
        if self.instance is None:
            if "reference_currency" not in attrs or "currency" not in attrs:
                base = resolve_base_currency()
                attrs.setdefault("reference_currency", base)
                attrs.setdefault("currency", base)
        return attrs
