from django.contrib.postgres.indexes import GinIndex
from django.db import models

from mod.tnt.tnt.models import Tenant
from utl.models import BaseModel

ROLE_CHOICES = [
  ('tenant', 'Tenant'),
  ('admin', 'Admin'),
  ('member', 'Member'),
  ('viewer', 'Viewer'),
]


class User(BaseModel):
  tenant = models.ForeignKey(Tenant, on_delete=models.PROTECT, related_name='users')
  email = models.CharField(max_length=150)
  password = models.CharField(max_length=255)
  role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='member', db_index=True)

  class Meta:
    db_table = 'usr_user'
    ordering = ['-created_at']
    constraints = [
      models.UniqueConstraint(fields=['tenant', 'email'], name='uq_usr_user_tenant_email'),
    ]
    indexes = [
      models.Index(fields=['-created_at'], name='ix_usr_user_created_desc'),
      models.Index(fields=['is_active', '-created_at'], name='ix_usr_user_active_created'),
      GinIndex(fields=['email'], name='ix_usr_user_email_trgm', opclasses=['gin_trgm_ops']),
    ]

  def __str__(self) -> str:
    return self.email
