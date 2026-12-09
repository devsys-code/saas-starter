from mod.tnt.tnt.filters import TenantFilter
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.serializers import TenantSerializer
from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
)


class _TenantConfig:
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


class TenantListView(_TenantConfig, BaseListView):
    pass


class TenantDetailView(_TenantConfig, BaseDetailView):
    pass


class TenantCreateView(_TenantConfig, BaseCreateView):
    pass


class TenantUpdateView(_TenantConfig, BaseUpdateView):
    pass


class TenantDeleteView(_TenantConfig, BaseDeleteView):
    pass


class TenantRestoreView(_TenantConfig, BaseRestoreView):
    pass
