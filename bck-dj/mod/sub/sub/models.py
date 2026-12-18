from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.fin.cur.models import Currency
from mod.tnt.tnt.models import Tenant
from utl.models import BaseModel

SUB_STATUS_CHOICES = [('red', 'Red'), ('yellow', 'Yellow'), ('green', 'Green')]


class Subscription(BaseModel):
  tenant = models.OneToOneField(Tenant, on_delete=models.PROTECT, related_name='subscription')
  currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='subscriptions')
  plan_name = models.CharField(max_length=50)
  amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
  status = models.CharField(max_length=30, choices=SUB_STATUS_CHOICES, default='green', db_index=True)
  start_date = models.DateTimeField()
  end_date = models.DateTimeField(null=True, blank=True)

  class Meta:
    db_table = 'sub_subscription'
    ordering = ['-created_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_sub_sub_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_sub_sub_active_created'),
      GinIndex(fields=['plan_name'], name='ix_sub_sub_plan_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return f'{self.tenant_id}:{self.plan_name}'
