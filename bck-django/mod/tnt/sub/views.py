from django.utils import timezone

from mod.tnt.sub.filters import SubscriptionFilter
from mod.tnt.sub.models import Subscription
from mod.tnt.sub.serializers import SubscriptionSerializer
from mod.tnt.tnt.models import Tenant
from utl.choices import TrafficStatus
from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
)


class _SubscriptionConfig:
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


class SubscriptionListView(_SubscriptionConfig, BaseListView):
    pass


class SubscriptionDetailView(_SubscriptionConfig, BaseDetailView):
    pass


class SubscriptionCreateView(_SubscriptionConfig, BaseCreateView):
    pass


class SubscriptionUpdateView(_SubscriptionConfig, BaseUpdateView):
    pass


class SubscriptionDeleteView(_SubscriptionConfig, BaseDeleteView):
    pass


class SubscriptionRestoreView(_SubscriptionConfig, BaseRestoreView):
    pass
