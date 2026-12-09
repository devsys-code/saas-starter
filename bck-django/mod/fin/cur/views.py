from mod.fin.cur.filters import CurrencyFilter
from mod.fin.cur.models import Currency
from mod.fin.cur.serializers import CurrencySerializer
from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
)


class _CurrencyConfig:
    queryset = Currency.objects.all()
    serializer_class = CurrencySerializer
    filterset_class = CurrencyFilter
    entity_name = "Currency"
    policies = {
        "list": "read",
        "retrieve": "read",
        "create": "tenantOnly",
        "update": "tenantOnly",
        "destroy": "tenantOnly",
        "restore": "tenantOnly",
    }
    order_fields = (
        "id",
        "code",
        "name",
        "decimals",
        "is_base",
        "allows_subscription",
        "is_active",
        "created_at",
        "updated_at",
        "deleted_at",
    )
    string_fields = ("name",)
    exact_fields = ("code", "is_base", "allows_subscription")
    tenant_field = None


class CurrencyListView(_CurrencyConfig, BaseListView):
    pass


class CurrencyDetailView(_CurrencyConfig, BaseDetailView):
    pass


class CurrencyCreateView(_CurrencyConfig, BaseCreateView):
    pass


class CurrencyUpdateView(_CurrencyConfig, BaseUpdateView):
    pass


class CurrencyDeleteView(_CurrencyConfig, BaseDeleteView):
    pass


class CurrencyRestoreView(_CurrencyConfig, BaseRestoreView):
    pass
