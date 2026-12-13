from rest_framework import serializers

from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.serializers import BaseSerializer


class PersonSerializer(BaseSerializer):
  user_id = serializers.PrimaryKeyRelatedField(
    source='user',
    queryset=User.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )

  action_fields = {
    'list': ('id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('user_id', 'first_name', 'last_name', 'phone'),
    'update': ('first_name', 'last_name', 'phone'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Person
    fields = ('id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at')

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
