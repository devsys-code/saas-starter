from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.tnt.tnt.filters import TenantFilter
from apps.tnt.tnt.models import Tenant
from apps.tnt.tnt.serializers import TenantSerializer
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="tenant_list", tags=["tenant"]),
    retrieve=extend_schema(operation_id="tenant_detail", tags=["tenant"]),
    create=extend_schema(operation_id="tenant_create", tags=["tenant"]),
    update=extend_schema(operation_id="tenant_update", tags=["tenant"]),
    destroy=extend_schema(operation_id="tenant_delete", tags=["tenant"]),
    restore=extend_schema(operation_id="tenant_restore", tags=["tenant"]),
)
class TenantViewSet(CrudMixin, CrudModelViewSet):
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    filterset_class = TenantFilter
    entity_name = "Tenant"
    policies = {action: "tenantOnly" for action in ("list", "retrieve", "create", "update", "destroy", "restore")}
    order_fields = ("id", "name", "slug", "country_code", "is_active", "created_at", "updated_at", "deleted_at")
    string_fields = ("name",)
    id_fields = ("reference_currency_id", "currency_id")
    exact_fields = ("slug", "country_code")
    tenant_field = None
