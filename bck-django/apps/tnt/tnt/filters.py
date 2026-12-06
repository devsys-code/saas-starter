from django_filters import CharFilter

from apps.tnt.tnt.models import Tenant
from apps.utl.filters import BaseFilterSet


class TenantFilter(BaseFilterSet):
    search_fields = ('name',)
    name_contains = CharFilter(field_name='name', lookup_expr='icontains')
    name_starts = CharFilter(field_name='name', lookup_expr='istartswith')
    name_ends = CharFilter(field_name='name', lookup_expr='iendswith')
    slug = CharFilter(field_name='slug', lookup_expr='exact')

    class Meta:
        model = Tenant
        fields = []
