from rest_framework import serializers
from rest_framework.exceptions import ValidationError

from mod.fin.cur.models import Currency
from mod.fin.rat.models import ExchangeRate
from utl.serializers import BaseSerializer


class ExchangeRateSerializer(BaseSerializer):
  from_currency_id = serializers.PrimaryKeyRelatedField(
    source='from_currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )
  to_currency_id = serializers.PrimaryKeyRelatedField(
    source='to_currency',
    queryset=Currency.objects.filter(is_active=True),
    pk_field=serializers.UUIDField(),
  )

  action_fields = {
    'list': ('id', 'from_currency_id', 'to_currency_id', 'rate', 'effective_at', 'source', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'from_currency_id', 'to_currency_id', 'rate', 'effective_at', 'source', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('from_currency_id', 'to_currency_id', 'rate', 'effective_at', 'source'),
    'update': ('from_currency_id', 'to_currency_id', 'rate', 'effective_at', 'source'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = ExchangeRate
    fields = ('id', 'from_currency_id', 'to_currency_id', 'rate', 'effective_at', 'source', 'is_active', 'created_at', 'updated_at', 'deleted_at')

  def validate(self, attrs):
    from_cur = attrs.get('from_currency') or getattr(self.instance, 'from_currency', None)
    to_cur = attrs.get('to_currency') or getattr(self.instance, 'to_currency', None)
    if from_cur and to_cur and from_cur.id == to_cur.id:
      raise ValidationError({'to_currency_id': ['must be different from from_currency_id.']})
    rate = attrs.get('rate')
    if rate is not None and rate <= 0:
      raise ValidationError({'rate': ['must be greater than 0.']})
    return attrs
