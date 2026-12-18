from rest_framework import serializers

from mod.tnt.tnt.models import Tenant
from mod.tsk.tsk.models import Task
from mod.usr.usr.models import User
from utl.serializers import BaseSerializer


class TaskSerializer(BaseSerializer):
  tenant_id = serializers.PrimaryKeyRelatedField(
    source='tenant',
    queryset=Tenant.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  user_id = serializers.PrimaryKeyRelatedField(
    source='user',
    queryset=User.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
    allow_null=True,
  )

  action_fields = {
    'list': ['id', 'tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
    'detail': ['id', 'tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'],
    'create': ['tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date'],
    'update': ['user_id', 'title', 'description', 'price', 'status', 'due_date'],
    'delete': [],
    'restore': [],
  }

  class Meta:
    model = Task
    fields = ['id', 'tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at']
    extra_kwargs = {
      'description': {'max_length': 2000},
    }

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
  def as_delete(cls):
    return cls.for_action('delete')

  @classmethod
  def as_restore(cls):
    return cls.for_action('restore')
