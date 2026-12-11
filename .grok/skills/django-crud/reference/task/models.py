from django.contrib.postgres.indexes import GinIndex
from django.db import models

from utl.models import BaseAuditModel

STATUS_CHOICES = [('red', 'Red'), ('yellow', 'Yellow'), ('green', 'Green')]


class Task(BaseAuditModel):
  title = models.CharField(max_length=200)
  description = models.TextField(max_length=2000, null=True, blank=True)
  status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='yellow', db_index=True)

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
