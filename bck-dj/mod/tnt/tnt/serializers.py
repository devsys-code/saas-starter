from django.db import transaction
from rest_framework import serializers

from mod.tnt.tnt.models import Tenant
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from mod.uth.uth.views import build_auth_payload
from utl.security import hash_password
from utl.serializers import BaseSerializer


class TenantSerializer(BaseSerializer):
  email = serializers.CharField(write_only=True, required=True, min_length=3, max_length=150)
  password = serializers.CharField(write_only=True, required=True, min_length=6, max_length=255)
  first_name = serializers.CharField(write_only=True, required=True, min_length=1, max_length=80)
  last_name = serializers.CharField(write_only=True, required=True, min_length=1, max_length=80)
  phone = serializers.CharField(write_only=True, required=False, allow_null=True, allow_blank=True, max_length=30)

  action_fields = {
    'list': ('id', 'name', 'slug', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'name', 'slug', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('name', 'slug', 'email', 'password', 'first_name', 'last_name', 'phone'),
    'update': ('name', 'slug'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Tenant
    fields = ('id', 'name', 'slug', 'email', 'password', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at')

  def validate_slug(self, value: str) -> str:
    return value.strip().lower()

  def create(self, validated_data):
    email = validated_data.pop('email', None)
    password = validated_data.pop('password', None)
    first_name = validated_data.pop('first_name', None)
    last_name = validated_data.pop('last_name', None)
    phone = validated_data.pop('phone', None)

    with transaction.atomic():
      tenant = Tenant.objects.create(**validated_data)
      if email and password and first_name and last_name:
        user = User.objects.create(
          tenant=tenant,
          email=email.strip().lower(),
          password=hash_password(password),
          role='admin',
        )
        person = Person.objects.create(
          user=user,
          first_name=first_name.strip(),
          last_name=last_name.strip(),
          phone=phone or None,
        )
        tenant._extra_response = build_auth_payload(tenant, user, person)
    return tenant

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
