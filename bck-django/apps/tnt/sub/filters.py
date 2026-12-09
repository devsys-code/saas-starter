from django_filters import CharFilter, ChoiceFilter, NumberFilter

from apps.tnt.sub.models import Subscription
from apps.utl.choices import TrafficStatus
from apps.utl.filters import BaseFilterSet


class SubscriptionFilter(BaseFilterSet):
    search_fields = ("plan_name",)
    tenant_id = CharFilter(method="uuid_list")
    currency_id = CharFilter(method="uuid_list")
    plan_name_contains = CharFilter(field_name="plan_name", lookup_expr="icontains")
    plan_name_starts = CharFilter(field_name="plan_name", lookup_expr="istartswith")
    plan_name_ends = CharFilter(field_name="plan_name", lookup_expr="iendswith")
    amount_min = NumberFilter(field_name="amount", lookup_expr="gte")
    amount_max = NumberFilter(field_name="amount", lookup_expr="lte")
    status = ChoiceFilter(field_name="status", choices=TrafficStatus.choices)
    start_date = CharFilter(method="exact_day")
    start_date_from = CharFilter(method="range_from")
    start_date_to = CharFilter(method="range_to")
    end_date = CharFilter(method="exact_day")
    end_date_from = CharFilter(method="range_from")
    end_date_to = CharFilter(method="range_to")

    class Meta:
        model = Subscription
        fields = []
