from mod.sub.sub.models import Subscription
from utl.filter import BaseFilter


class SubscriptionFilter(BaseFilter):
  model = Subscription
  string_fields = ('plan_name',)
  exact_fields = ('status',)
  enum_fields = {'status': ('red', 'yellow', 'green')}
  bool_fields = ('is_active',)
  number_fields = ('amount',)
  date_fields = ('start_date', 'end_date', 'created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'tenant_id', 'currency_id')
  search_text_fields = ('plan_name',)
  search_enum_fields = {'status': ('red', 'yellow', 'green')}
  search_uuid_fields = ('id', 'tenant_id', 'currency_id')
  ordering_fields = (
    'id',
    'tenant_id',
    'currency_id',
    'plan_name',
    'amount',
    'status',
    'start_date',
    'end_date',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  )
  default_ordering = '-created_at'
