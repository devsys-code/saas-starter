from rest_framework import serializers

from mod.fin.cur.models import Currency
from mod.fin.cur.util import validate_active_currency
from mod.sub.sub.models import Subscription
from mod.tnt.tnt.models import Tenant
from utl.serializers import BaseSerializer


class SubscriptionSerializer(BaseSerializer):
  tenant_id = serializers.PrimaryKeyRelatedField(
    source='tenant',
    queryset=Tenant.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
    required=False,
  )
  currency_id = serializers.PrimaryKeyRelatedField(
    source='currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )

  action_fields = {
    'list': ('id', 'tenant_id', 'currency_id', 'plan_name', 'amount', 'status', 'start_date', 'end_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'tenant_id', 'currency_id', 'plan_name', 'amount', 'status', 'start_date', 'end_date', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('tenant_id', 'currency_id', 'plan_name', 'amount', 'status', 'start_date', 'end_date'),
    'update': ('currency_id', 'plan_name', 'amount', 'status', 'start_date', 'end_date'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Subscription
    fields = ('id', 'tenant_id', 'currency_id', 'plan_name', 'amount', 'status', 'start_date', 'end_date', 'is_active', 'created_at', 'updated_at', 'deleted_at')

  def validate_currency_id(self, value):
    return validate_active_currency(value, 'currency_id', require_subscription=True)
