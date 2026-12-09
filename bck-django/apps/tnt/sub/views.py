from django.utils import timezone
from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.tnt.sub.filters import SubscriptionFilter
from apps.tnt.sub.models import Subscription
from apps.tnt.sub.serializers import SubscriptionSerializer
from apps.tnt.tnt.models import Tenant
from apps.utl.choices import TrafficStatus
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="subscription_list", tags=["subscription"]),
    retrieve=extend_schema(operation_id="subscription_detail", tags=["subscription"]),
    create=extend_schema(operation_id="subscription_create", tags=["subscription"]),
    update=extend_schema(operation_id="subscription_update", tags=["subscription"]),
    destroy=extend_schema(operation_id="subscription_delete", tags=["subscription"]),
    restore=extend_schema(operation_id="subscription_restore", tags=["subscription"]),
)
class SubscriptionViewSet(CrudMixin, CrudModelViewSet):
    queryset = Subscription.objects.all()
    serializer_class = SubscriptionSerializer
    filterset_class = SubscriptionFilter
    entity_name = "Subscription"
    policies = {action: "tenantOnly" for action in ("list", "retrieve", "create", "update", "destroy", "restore")}
    order_fields = (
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
    )
    string_fields = ("plan_name",)
    id_fields = ("tenant_id", "currency_id")
    number_fields = ("amount",)
    exact_fields = ("status",)
    date_fields = ("start_date", "end_date")
    tenant_field = "tenant_id"
    select_related_fields = ("tenant",)

    def after_write(self, instance, raw: dict) -> None:
        status = raw.get("status") if isinstance(raw, dict) else None
        now = timezone.now()
        if status == TrafficStatus.RED:
            Tenant.objects.filter(id=instance.tenant_id).update(is_active=False, deleted_at=now, updated_at=now)
        elif status == TrafficStatus.GREEN:
            Tenant.objects.filter(id=instance.tenant_id).update(is_active=True, deleted_at=None, updated_at=now)
