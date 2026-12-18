from rest_framework import serializers

from mod.tnt.tnt.models import Tenant
from mod.usr.usr.models import User
from utl.security import hash_password
from utl.serializers import BaseSerializer


class UserSerializer(BaseSerializer):
  tenant_id = serializers.PrimaryKeyRelatedField(
    source='tenant',
    queryset=Tenant.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  password = serializers.CharField(write_only=True, min_length=6, max_length=255)

  action_fields = {
    'list': ('id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('tenant_id', 'email', 'password', 'role'),
    'update': ('email', 'password', 'role'),
    'self_update': ('password',),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = User
    fields = ('id', 'tenant_id', 'email', 'password', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at')
    validators = []

  def validate_email(self, value: str) -> str:
    return value.strip().lower()

  def validate_password(self, value: str) -> str:
    return hash_password(value)

  @classmethod
  def as_list(cls):
    return cls.for_action('list')

  @classmethod
  def as_detail(cls):
    return cls.for_action('detail')

  @classmethod
  def as_create(cls):
    return cls.for_action('create')

  @classmethod
  def as_update(cls):
    return cls.for_action('update')

  @classmethod
  def as_self_update(cls):
    return cls.for_action('self_update')

  @classmethod
  def as_delete(cls):
    return cls.for_action('delete')

  @classmethod
  def as_restore(cls):
    return cls.for_action('restore')
