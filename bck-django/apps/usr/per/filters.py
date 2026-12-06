from django_filters import CharFilter

from apps.usr.per.models import Person
from apps.utl.filters import BaseFilterSet


class PersonFilter(BaseFilterSet):
    search_fields = ('first_name', 'last_name', 'phone')
    user_id = CharFilter(method='uuid_list')
    first_name_contains = CharFilter(field_name='first_name', lookup_expr='icontains')
    first_name_starts = CharFilter(field_name='first_name', lookup_expr='istartswith')
    first_name_ends = CharFilter(field_name='first_name', lookup_expr='iendswith')
    last_name_contains = CharFilter(field_name='last_name', lookup_expr='icontains')
    last_name_starts = CharFilter(field_name='last_name', lookup_expr='istartswith')
    last_name_ends = CharFilter(field_name='last_name', lookup_expr='iendswith')
    phone_contains = CharFilter(field_name='phone', lookup_expr='icontains')
    phone_starts = CharFilter(field_name='phone', lookup_expr='istartswith')
    phone_ends = CharFilter(field_name='phone', lookup_expr='iendswith')

    class Meta:
        model = Person
        fields = []
