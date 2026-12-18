from rest_framework import serializers

from mod.fin.cur.models import Currency
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import create_tenant_with_owner
from utl.serializers import BaseSerializer


class TenantSerializer(BaseSerializer):
  reference_currency_id = serializers.PrimaryKeyRelatedField(
    source='reference_currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  currency_id = serializers.PrimaryKeyRelatedField(
    source='currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  country_code = serializers.CharField(required=False, min_length=2, max_length=2, default='US')
  email = serializers.CharField(write_only=True, required=True, min_length=3, max_length=150)
  password = serializers.CharField(write_only=True, required=True, min_length=6, max_length=255)
  first_name = serializers.CharField(write_only=True, required=True, min_length=1, max_length=80)
  last_name = serializers.CharField(write_only=True, required=True, min_length=1, max_length=80)
  phone = serializers.CharField(write_only=True, required=False, allow_null=True, allow_blank=True, max_length=30)

  action_fields = {
    'list': ('id', 'name', 'slug', 'country_code', 'reference_currency_id', 'currency_id', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'name', 'slug', 'country_code', 'reference_currency_id', 'currency_id', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('name', 'slug', 'country_code', 'reference_currency_id', 'currency_id', 'email', 'password', 'first_name', 'last_name', 'phone'),
    'update': ('name', 'slug', 'country_code', 'reference_currency_id', 'currency_id'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Tenant
    fields = (
      'id',
      'name',
      'slug',
      'country_code',
      'reference_currency_id',
      'currency_id',
      'email',
      'password',
      'first_name',
      'last_name',
      'phone',
      'is_active',
      'created_at',
      'updated_at',
      'deleted_at',
    )

  def validate_slug(self, value: str) -> str:
    return value.strip().lower()

  def validate_country_code(self, value: str) -> str:
    return value.strip().upper()

  def create(self, validated_data):
    return create_tenant_with_owner(validated_data)
