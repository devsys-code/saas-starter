from mod.usr.usr.models import ROLE_CHOICES
from utl.filter import BaseFilter


class UserFilter(BaseFilter):
  string_fields = ('email',)
  exact_fields = ('role',)
  choice_fields = {'role': tuple(c[0] for c in ROLE_CHOICES)}
  bool_fields = ('is_active',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'tenant_id')
  search_text_fields = ('email',)
  search_exact_fields = ('role',)
  search_uuid_fields = ('id', 'tenant_id')
  ordering_fields = ('id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at')
  default_ordering = '-created_at'
