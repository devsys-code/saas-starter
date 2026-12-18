from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.fin.cur.models import Currency
from utl.models import BaseModel


class Tenant(BaseModel):
  name = models.CharField(max_length=120)
  slug = models.CharField(max_length=80, unique=True)
  country_code = models.CharField(max_length=2, default='US', db_index=True)
  reference_currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='reference_tenants')
  currency = models.ForeignKey(Currency, on_delete=models.PROTECT, related_name='local_tenants')

  class Meta:
    db_table = 'tnt_tenant'
    ordering = ['-created_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_tnt_tenant_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_tnt_tenant_active_created'),
      GinIndex(fields=['name'], name='ix_tnt_tenant_name_trgm', opclasses=['gin_trgm_ops']),
      GinIndex(fields=['slug'], name='ix_tnt_tenant_slug_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return self.slug
