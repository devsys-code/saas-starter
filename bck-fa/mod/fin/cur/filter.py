from mod.fin.cur.models import Currency
from utl.filter import BaseFilter


class CurrencyFilter(BaseFilter):
  model = Currency
  string_fields = ('code', 'name', 'symbol')
  exact_fields = ('code',)
  bool_fields = ('is_base', 'allows_subscription', 'is_active')
  number_fields = ('decimals',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id',)
  search_text_fields = ('code', 'name')
  search_uuid_fields = ('id',)
  ordering_fields = (
    'id',
    'code',
    'name',
    'symbol',
    'decimals',
    'is_base',
    'allows_subscription',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  )
  default_ordering = 'code'
