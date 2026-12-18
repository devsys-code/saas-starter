from mod.fin.cur.models import Currency
from utl.serializers import BaseSerializer


class CurrencySerializer(BaseSerializer):
  action_fields = {
    'list': ('id', 'code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'detail': ('id', 'code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription', 'is_active', 'created_at', 'updated_at', 'deleted_at'),
    'create': ('code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription'),
    'update': ('code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription'),
    'delete': (),
    'restore': (),
  }

  class Meta:
    model = Currency
    fields = ('id', 'code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription', 'is_active', 'created_at', 'updated_at', 'deleted_at')

  def validate_code(self, value: str) -> str:
    return value.strip().upper()
