from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.tnt.tnt.models import Tenant
from mod.usr.usr.models import User
from utl.models import BaseModel

STATUS_CHOICES = [('red', 'Red'), ('yellow', 'Yellow'), ('green', 'Green')]


class Task(BaseModel):
  tenant = models.ForeignKey(Tenant, on_delete=models.PROTECT, related_name='tasks')
  user = models.ForeignKey(User, on_delete=models.PROTECT, null=True, blank=True, related_name='tasks')
  title = models.CharField(max_length=150)
  description = models.TextField(max_length=2000, null=True, blank=True)
  price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
  status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='yellow', db_index=True)
  due_date = models.DateTimeField(null=True, blank=True)

  class Meta:
    db_table = 'tsk_task'
    ordering = ['-created_at']
    indexes = [
      models.Index(fields=['-created_at'], name='ix_tsk_task_created_at_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_tsk_task_active_created'),
      GinIndex(fields=['title'], name='ix_tsk_task_title_trgm', opclasses=['gin_trgm_ops']),
      GinIndex(fields=['description'], name='ix_tsk_task_desc_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return self.title
