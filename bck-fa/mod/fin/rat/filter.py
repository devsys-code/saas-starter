from mod.fin.rat.models import ExchangeRate
from utl.filter import BaseFilter


class ExchangeRateFilter(BaseFilter):
  model = ExchangeRate
  string_fields = ('source',)
  bool_fields = ('is_active',)
  number_fields = ('rate',)
  date_fields = ('effective_at', 'created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'from_currency_id', 'to_currency_id')
  search_text_fields = ('source',)
  search_uuid_fields = ('id', 'from_currency_id', 'to_currency_id')
  ordering_fields = (
    'id',
    'from_currency_id',
    'to_currency_id',
    'rate',
    'effective_at',
    'source',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  )
  default_ordering = '-effective_at'
