import uuid

from django.db import models
from django.utils import timezone


class BaseAuditQuerySet(models.QuerySet):
  def active(self):
    return self.filter(is_active=True)

  def deleted(self):
    return self.filter(is_active=False)


class BaseAuditManager(models.Manager.from_queryset(BaseAuditQuerySet)):
  pass


class BaseAuditModel(models.Model):
  id = models.UUIDField(primary_key=True, default=uuid.uuid7, editable=False)
  is_active = models.BooleanField(default=True, db_index=True)
  created_at = models.DateTimeField(auto_now_add=True)
  updated_at = models.DateTimeField(auto_now=True)
  deleted_at = models.DateTimeField(null=True, blank=True)

  objects = BaseAuditManager()

  class Meta:
    abstract = True

  def soft_delete(self) -> None:
    self.is_active = False
    self.deleted_at = timezone.now()
    self.save(update_fields=['is_active', 'deleted_at', 'updated_at'])

  def restore(self) -> None:
    self.is_active = True
    self.deleted_at = None
    self.save(update_fields=['is_active', 'deleted_at', 'updated_at'])
