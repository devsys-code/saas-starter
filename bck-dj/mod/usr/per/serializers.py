from rest_framework import serializers

from mod.usr.per.models import Person
from mod.usr.per.util import (
  create_person_with_user,
  delete_person_with_user,
  restore_person_with_user,
  update_person_with_user,
)
from mod.usr.usr.models import ROLE_CHOICES, User
from utl.serializers import BaseSerializer


class PersonSerializer(BaseSerializer):
  user_tenant_id = serializers.UUIDField(source='user.tenant_id', read_only=True)
  user_email = serializers.CharField(source='user.email', read_only=True)
  user_role = serializers.CharField(source='user.role', read_only=True)
  user_is_active = serializers.BooleanField(source='user.is_active', read_only=True)
  user_id = serializers.PrimaryKeyRelatedField(
    source='user',
    queryset=User.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  tenant_id = serializers.UUIDField(write_only=True, required=False, allow_null=True)
  email = serializers.CharField(write_only=True, required=False, min_length=3, max_length=150)
  password = serializers.CharField(write_only=True, required=False, min_length=6, max_length=255)
  role = serializers.ChoiceField(
    choices=ROLE_CHOICES,
    write_only=True,
    required=False,
    default='member',
  )

  action_fields = {
    'list': (
      'id',
      'user_id',
      'user_tenant_id',
      'user_email',
      'user_role',
      'user_is_active',
      'first_name',
      'last_name',
      'phone',
      'is_active',
      'created_at',
      'updated_at',
      'deleted_at',
    ),
    'detail': (
      'id',
      'user_id',
      'user_tenant_id',
      'user_email',
      'user_role',
      'user_is_active',
      'first_name',
      'last_name',
      'phone',
      'is_active',
      'created_at',
      'updated_at',
      'deleted_at',
    ),
    'create': ('tenant_id', 'email', 'password', 'role', 'first_name', 'last_name', 'phone'),
    'record': ('user_id', 'first_name', 'last_name', 'phone'),
    'update': ('email', 'password', 'role', 'first_name', 'last_name', 'phone'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Person
    fields = (
      'id',
      'user_id',
      'user_tenant_id',
      'user_email',
      'user_role',
      'user_is_active',
      'tenant_id',
      'email',
      'password',
      'role',
      'first_name',
      'last_name',
      'phone',
      'is_active',
      'created_at',
      'updated_at',
      'deleted_at',
    )

  def create(self, validated_data):
    return create_person_with_user(validated_data, request=self.context.get('request'))

  def update(self, instance, validated_data):
    return update_person_with_user(instance, validated_data, request=self.context.get('request'))

  @classmethod
  def delete_instance(cls, instance, request=None):
    return delete_person_with_user(instance, request=request)

  @classmethod
  def restore_instance(cls, instance, request=None):
    return restore_person_with_user(instance, request=request)

  @classmethod
  def as_record(cls):
    return cls.for_action('record')
