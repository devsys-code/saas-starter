from mod.tnt.tnt.models import Tenant
from utl.filter import BaseFilter


class TenantFilter(BaseFilter):
  model = Tenant
  string_fields = ('name', 'slug')
  exact_fields = ('slug',)
  bool_fields = ('is_active',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id',)
  search_text_fields = ('name', 'slug')
  search_uuid_fields = ('id',)
  ordering_fields = ('id', 'name', 'slug', 'is_active', 'created_at', 'updated_at', 'deleted_at')
  default_ordering = '-created_at'
