from django_filters import CharFilter, ChoiceFilter, NumberFilter

from apps.tsk.tsk.models import Task
from apps.utl.choices import TrafficStatus
from apps.utl.filters import BaseFilterSet


class TaskFilter(BaseFilterSet):
    search_fields = ("title", "description")
    tenant_id = CharFilter(method="uuid_list")
    user_id = CharFilter(method="uuid_list")
    title_contains = CharFilter(field_name="title", lookup_expr="icontains")
    title_starts = CharFilter(field_name="title", lookup_expr="istartswith")
    title_ends = CharFilter(field_name="title", lookup_expr="iendswith")
    description_contains = CharFilter(field_name="description", lookup_expr="icontains")
    description_starts = CharFilter(field_name="description", lookup_expr="istartswith")
    description_ends = CharFilter(field_name="description", lookup_expr="iendswith")
    status = ChoiceFilter(field_name="status", choices=TrafficStatus.choices)
    price_min = NumberFilter(field_name="price", lookup_expr="gte")
    price_max = NumberFilter(field_name="price", lookup_expr="lte")
    due_date = CharFilter(method="exact_day")
    due_date_from = CharFilter(method="range_from")
    due_date_to = CharFilter(method="range_to")

    class Meta:
        model = Task
        fields = []
