from mod.tnt.tnt.models import Tenant
from utl.filter import BaseFilter


class TenantFilter(BaseFilter):
  model = Tenant
  string_fields = ('name', 'slug', 'country_code')
  exact_fields = ('slug', 'country_code')
  bool_fields = ('is_active',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'reference_currency_id', 'currency_id')
  search_text_fields = ('name', 'slug', 'country_code')
  search_uuid_fields = ('id', 'reference_currency_id', 'currency_id')
  ordering_fields = (
    'id',
    'name',
    'slug',
    'country_code',
    'reference_currency_id',
    'currency_id',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  )
  default_ordering = '-created_at'
