from django.db import models

from apps.utl.choices import TrafficStatus
from apps.utl.models import BaseModel


class Subscription(BaseModel):
    tenant = models.OneToOneField("tnt.Tenant", on_delete=models.CASCADE, related_name="subscription")
    currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="subscriptions",
        db_index=False,
    )
    plan_name = models.CharField(max_length=50)
    amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=TrafficStatus.choices, default=TrafficStatus.GREEN)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "subscription"
        indexes = [
            models.Index(fields=["tenant", "is_active", "created_at", "deleted_at"]),
            models.Index(fields=["currency"], name="subscription_cur_idx"),
        ]
