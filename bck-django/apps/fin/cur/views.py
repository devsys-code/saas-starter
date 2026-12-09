from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.fin.cur.filters import CurrencyFilter
from apps.fin.cur.models import Currency
from apps.fin.cur.serializers import CurrencySerializer
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="currency_list", tags=["currency"]),
    retrieve=extend_schema(operation_id="currency_detail", tags=["currency"]),
    create=extend_schema(operation_id="currency_create", tags=["currency"]),
    update=extend_schema(operation_id="currency_update", tags=["currency"]),
    destroy=extend_schema(operation_id="currency_delete", tags=["currency"]),
    restore=extend_schema(operation_id="currency_restore", tags=["currency"]),
)
class CurrencyViewSet(CrudMixin, CrudModelViewSet):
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
