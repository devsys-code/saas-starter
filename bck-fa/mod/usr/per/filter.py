from mod.usr.per.models import Person
from utl.filter import BaseFilter


class PersonFilter(BaseFilter):
  model = Person
  string_fields = ('first_name', 'last_name', 'phone')
  bool_fields = ('is_active',)
  date_fields = ('created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'user_id')
  search_text_fields = ('first_name', 'last_name', 'phone')
  search_uuid_fields = ('id', 'user_id')
  ordering_fields = ('id', 'user_id', 'first_name', 'last_name', 'phone', 'is_active', 'created_at', 'updated_at', 'deleted_at')
  default_ordering = '-created_at'
