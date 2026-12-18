from mod.sub.pay.models import Payment
from utl.filter import BaseFilter


class PaymentFilter(BaseFilter):
  model = Payment
  exact_fields = ('status',)
  enum_fields = {'status': ('red', 'yellow', 'green')}
  bool_fields = ('is_active',)
  number_fields = ('amount', 'exchange_rate', 'base_amount')
  date_fields = ('paid_at', 'created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'subscription_id', 'currency_id')
  search_enum_fields = {'status': ('red', 'yellow', 'green')}
  search_uuid_fields = ('id', 'subscription_id', 'currency_id')
  ordering_fields = (
    'id',
    'subscription_id',
    'currency_id',
    'amount',
    'exchange_rate',
    'base_amount',
    'status',
    'paid_at',
    'is_active',
    'created_at',
    'updated_at',
    'deleted_at',
  )
  default_ordering = '-created_at'
