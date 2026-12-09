from django.utils import timezone

from mod.tnt.pay.filters import PaymentFilter
from mod.tnt.pay.models import Payment
from mod.tnt.pay.serializers import PaymentSerializer
from mod.tnt.sub.models import Subscription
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


class _PaymentConfig:
    queryset = Payment.objects.all()
    serializer_class = PaymentSerializer
    filterset_class = PaymentFilter
    entity_name = "Payment"
    policies = {action: "tenantOnly" for action in ("list", "retrieve", "create", "update", "destroy", "restore")}
    order_fields = (
        "id",
        "subscription_id",
        "currency_id",
        "amount",
        "exchange_rate",
        "base_amount",
        "status",
        "paid_at",
        "is_active",
        "created_at",
        "updated_at",
        "deleted_at",
    )
    string_fields = ()
    id_fields = ("subscription_id", "currency_id")
    exact_fields = ("status",)
    number_fields = ("amount", "base_amount")
    date_fields = ("paid_at",)
    tenant_field = "subscription__tenant_id"
    select_related_fields = ("subscription",)

    def after_write(self, instance, raw: dict) -> None:
        raw_status = raw.get("status") if isinstance(raw, dict) else None
        status = raw_status if raw_status is not None else instance.status
        now = timezone.now()
        if status == TrafficStatus.GREEN:
            subscription = Subscription.objects.select_for_update().get(id=instance.subscription_id)
            Subscription.objects.filter(id=subscription.id).update(
                status=TrafficStatus.GREEN, is_active=True, deleted_at=None, updated_at=now
            )
            Tenant.objects.filter(id=subscription.tenant_id).update(is_active=True, deleted_at=None, updated_at=now)
        elif status == TrafficStatus.RED:
            subscription = Subscription.objects.select_for_update().get(id=instance.subscription_id)
            Subscription.objects.filter(id=subscription.id).update(status=TrafficStatus.RED, updated_at=now)
            Tenant.objects.filter(id=subscription.tenant_id).update(is_active=False, deleted_at=now, updated_at=now)


class PaymentListView(_PaymentConfig, BaseListView):
    pass


class PaymentDetailView(_PaymentConfig, BaseDetailView):
    pass


class PaymentCreateView(_PaymentConfig, BaseCreateView):
    pass


class PaymentUpdateView(_PaymentConfig, BaseUpdateView):
    pass


class PaymentDeleteView(_PaymentConfig, BaseDeleteView):
    pass


class PaymentRestoreView(_PaymentConfig, BaseRestoreView):
    pass
