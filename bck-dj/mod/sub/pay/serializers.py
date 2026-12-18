from decimal import Decimal
from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from mod.fin.cur.models import Currency
from mod.fin.cur.util import validate_active_currency
from mod.sub.pay.models import Payment
from mod.sub.sub.models import Subscription
from utl.serializers import BaseSerializer


class PaymentSerializer(BaseSerializer):
  subscription_id = serializers.PrimaryKeyRelatedField(
    source='subscription',
    queryset=Subscription.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )
  currency_id = serializers.PrimaryKeyRelatedField(
    source='currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )
  base_amount = serializers.DecimalField(max_digits=10, decimal_places=2, required=False)

  action_fields = {
    'list': ('id', 'subscription_id', 'currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', 'paid_at', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'subscription_id', 'currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', 'paid_at', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('subscription_id', 'currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', 'paid_at'),
    'update': ('currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', 'paid_at'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Payment
    fields = ('id', 'subscription_id', 'currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', 'paid_at', 'is_active', 'created_at', 'updated_at', 'deleted_at')

  def validate_currency_id(self, value):
    return validate_active_currency(value, 'currency_id', require_subscription=True)

  def validate(self, attrs):
    amount = attrs.get('amount')
    rate = attrs.get('exchange_rate', Decimal('1'))
    if amount is not None and amount <= 0:
      raise ValidationError({'amount': ['must be greater than 0.']})
    if rate is not None and rate <= 0:
      raise ValidationError({'exchange_rate': ['must be greater than 0.']})
    if attrs.get('base_amount') is None and amount is not None:
      attrs['base_amount'] = (amount * rate).quantize(Decimal('0.01'))
    return attrs
