from mod.usr.usr.dto import UserRole
from mod.usr.usr.models import User
from utl.filter import BaseFilter


class UserFilter(BaseFilter):
  model = User
  string_fields = ('email',)
  enum_fields = {'role': {r.value for r in UserRole}}
  bool_fields = ('is_active',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'tenant_id')
  search_text_fields = ('email',)
  search_exact_fields = ('role',)
  search_uuid_fields = ('id', 'tenant_id')
  ordering_fields = ('id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at')
  default_ordering = '-created_at'
