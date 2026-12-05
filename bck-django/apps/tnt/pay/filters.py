from django_filters import CharFilter, ChoiceFilter, NumberFilter

from apps.tnt.pay.models import Payment
from apps.utl.choices import TrafficStatus
from apps.utl.filters import BaseFilterSet


class PaymentFilter(BaseFilterSet):
    search_fields = ('currency',)
    subscription_id = CharFilter(method='uuid_list')
    amount_min = NumberFilter(field_name='amount', lookup_expr='gte')
    amount_max = NumberFilter(field_name='amount', lookup_expr='lte')
    currency_contains = CharFilter(field_name='currency', lookup_expr='icontains')
    currency_starts = CharFilter(field_name='currency', lookup_expr='istartswith')
    currency_ends = CharFilter(field_name='currency', lookup_expr='iendswith')
    status = ChoiceFilter(field_name='status', choices=TrafficStatus.choices)
    paid_at = CharFilter(method='exact_day')
    paid_at_from = CharFilter(method='range_from')
    paid_at_to = CharFilter(method='range_to')

    class Meta:
        model = Payment
        fields = []
