from django_filters import BooleanFilter, CharFilter

from apps.fin.cur.models import Currency
from apps.utl.filters import BaseFilterSet


class CurrencyFilter(BaseFilterSet):
    search_fields = ("name",)
    code = CharFilter(field_name="code", lookup_expr="exact")
    name_contains = CharFilter(field_name="name", lookup_expr="icontains")
    name_starts = CharFilter(field_name="name", lookup_expr="istartswith")
    name_ends = CharFilter(field_name="name", lookup_expr="iendswith")
    is_base = BooleanFilter(field_name="is_base")
    allows_subscription = BooleanFilter(field_name="allows_subscription")

    class Meta:
        model = Currency
        fields = []
