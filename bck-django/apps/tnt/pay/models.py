from django.db import models

from apps.utl.choices import TrafficStatus
from apps.utl.models import BaseModel


class Payment(BaseModel):
    subscription = models.ForeignKey('sub.Subscription', on_delete=models.CASCADE, related_name='payments')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=10, default='USD')
    status = models.CharField(max_length=10, choices=TrafficStatus.choices, default=TrafficStatus.GREEN)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'payment'
        indexes = [
            models.Index(fields=['subscription']),
        ]
