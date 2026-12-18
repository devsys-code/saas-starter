from django.db import models

from mod.fin.cur.models import Currency
from mod.sub.sub.models import Subscription
from utl.models import BaseModel

PAY_STATUS_CHOICES = [('red', 'Red'), ('yellow', 'Yellow'), ('green', 'Green')]


class Payment(BaseModel):
  subscription = models.ForeignKey(Subscription, on_delete=models.PROTECT, related_name='payments')
  currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='payments')
  amount = models.DecimalField(max_digits=10, decimal_places=2)
  exchange_rate = models.DecimalField(max_digits=18, decimal_places=6, default=1)
  base_amount = models.DecimalField(max_digits=10, decimal_places=2)
  status = models.CharField(max_length=30, choices=PAY_STATUS_CHOICES, default='green', db_index=True)
  paid_at = models.DateTimeField(null=True, blank=True)

  class Meta:
    db_table = 'sub_payment'
    ordering = ['-created_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_sub_pay_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_sub_pay_active_created'),
    ]

  def __str__(self) -> str:
    return f'{self.subscription_id}:{self.amount}'
