from django.contrib.postgres.indexes import GinIndex
from django.db import models

from utl.models import BaseModel


class Tenant(BaseModel):
  name = models.CharField(max_length=120)
  slug = models.CharField(max_length=80, unique=True)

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
