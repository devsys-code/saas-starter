from django.contrib.postgres.indexes import GinIndex
from django.db import models

from utl.models import BaseModel


class Currency(BaseModel):
  code = models.CharField(max_length=10, unique=True)
  name = models.CharField(max_length=80)
  symbol = models.CharField(max_length=10)
  decimals = models.IntegerField(default=2)
  is_base = models.BooleanField(default=False)
  allows_subscription = models.BooleanField(default=True)

  class Meta:
    db_table = 'fin_currency'
    ordering = ['code']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_fin_cur_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_fin_cur_active_created'),
      GinIndex(fields=['code'], name='ix_fin_cur_code_trgm', opclasses=['gin_trgm_ops']),
      GinIndex(fields=['name'], name='ix_fin_cur_name_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return self.code
