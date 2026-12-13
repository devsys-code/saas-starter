from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.usr.usr.models import User
from utl.models import BaseModel


class Person(BaseModel):
  user = models.OneToOneField(User, on_delete=models.PROTECT, related_name='person')
  first_name = models.CharField(max_length=80)
  last_name = models.CharField(max_length=80)
  phone = models.CharField(max_length=30, null=True, blank=True)

  class Meta:
    db_table = 'usr_person'
    ordering = ['-created_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_usr_per_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_usr_per_active_created'),
      GinIndex(fields=['first_name'], name='ix_usr_per_first_trgm', opclasses=['gin_trgm_ops']),
      GinIndex(fields=['last_name'], name='ix_usr_per_last_trgm', opclasses=['gin_trgm_ops']),
      GinIndex(fields=['phone'], name='ix_usr_per_phone_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return f'{self.first_name} {self.last_name}'
