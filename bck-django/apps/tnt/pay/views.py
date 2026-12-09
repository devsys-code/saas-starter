from django.utils import timezone
from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.tnt.pay.filters import PaymentFilter
from apps.tnt.pay.models import Payment
from apps.tnt.pay.serializers import PaymentSerializer
from apps.tnt.sub.models import Subscription
from apps.tnt.tnt.models import Tenant
from apps.utl.choices import TrafficStatus
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="payment_list", tags=["payment"]),
    retrieve=extend_schema(operation_id="payment_detail", tags=["payment"]),
    create=extend_schema(operation_id="payment_create", tags=["payment"]),
    update=extend_schema(operation_id="payment_update", tags=["payment"]),
    destroy=extend_schema(operation_id="payment_delete", tags=["payment"]),
    restore=extend_schema(operation_id="payment_restore", tags=["payment"]),
)
class PaymentViewSet(CrudMixin, CrudModelViewSet):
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
