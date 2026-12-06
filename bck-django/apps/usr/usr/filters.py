from django_filters import CharFilter, ChoiceFilter

from apps.usr.usr.models import User
from apps.utl.choices import UserRole
from apps.utl.filters import BaseFilterSet


class UserFilter(BaseFilterSet):
    search_fields = ('email',)
    tenant_id = CharFilter(method='uuid_list')
    email_contains = CharFilter(field_name='email', lookup_expr='icontains')
    email_starts = CharFilter(field_name='email', lookup_expr='istartswith')
    email_ends = CharFilter(field_name='email', lookup_expr='iendswith')
    role = ChoiceFilter(field_name='role', choices=UserRole.choices)

    class Meta:
        model = User
        fields = []
