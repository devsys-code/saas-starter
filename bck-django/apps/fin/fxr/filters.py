from django_filters import CharFilter, NumberFilter

from apps.fin.fxr.models import ExchangeRate
from apps.utl.filters import BaseFilterSet


class ExchangeRateFilter(BaseFilterSet):
    search_fields = ("source",)
    from_currency_id = CharFilter(method="uuid_list")
    to_currency_id = CharFilter(method="uuid_list")
    rate_min = NumberFilter(field_name="rate", lookup_expr="gte")
    rate_max = NumberFilter(field_name="rate", lookup_expr="lte")
    source_contains = CharFilter(field_name="source", lookup_expr="icontains")
    source_starts = CharFilter(field_name="source", lookup_expr="istartswith")
    source_ends = CharFilter(field_name="source", lookup_expr="iendswith")
    effective_at = CharFilter(method="exact_day")
    effective_at_from = CharFilter(method="range_from")
    effective_at_to = CharFilter(method="range_to")

    class Meta:
        model = ExchangeRate
        fields = []
