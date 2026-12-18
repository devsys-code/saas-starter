from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.fin.cur.models import Currency
from utl.models import BaseModel


class ExchangeRate(BaseModel):
  from_currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='from_rates')
  to_currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='to_rates')
  rate = models.DecimalField(max_digits=18, decimal_places=6)
  effective_at = models.DateTimeField()
  source = models.CharField(max_length=50, null=True, blank=True)

  class Meta:
    db_table = 'fin_exchange_rate'
    ordering = ['-effective_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_fin_rat_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_fin_rat_active_created'),
      models.Index(fields=['-effective_at'], name='ix_fin_rat_eff_desc'),
      GinIndex(fields=['source'], name='ix_fin_rat_source_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return f'{self.from_currency_id}->{self.to_currency_id}:{self.rate}'
