from django.db import models

from apps.utl.choices import TrafficStatus
from apps.utl.models import BaseModel


class Payment(BaseModel):
    subscription = models.ForeignKey("sub.Subscription", on_delete=models.CASCADE, related_name="payments")
    currency = models.ForeignKey(
        "cur.Currency",
        on_delete=models.PROTECT,
        related_name="payments",
        db_index=False,
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    exchange_rate = models.DecimalField(max_digits=18, decimal_places=6, default=1)
    base_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=TrafficStatus.choices, default=TrafficStatus.GREEN)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "payment"
        indexes = [
            models.Index(fields=["subscription"]),
            models.Index(fields=["currency"], name="payment_cur_idx"),
        ]
