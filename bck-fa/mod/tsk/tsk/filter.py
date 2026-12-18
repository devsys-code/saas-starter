from mod.tsk.tsk.dto import TaskStatus
from mod.tsk.tsk.models import Task
from utl.filter import BaseFilter


class TaskFilter(BaseFilter):
  model = Task
  string_fields = ('title', 'description')
  enum_fields = {'status': TaskStatus}
  bool_fields = ('is_active',)
  number_fields = ('price',)
  date_fields = ('due_date', 'created_at', 'updated_at', 'deleted_at')
  uuid_fields = ('id', 'tenant_id', 'user_id')
  search_text_fields = ('title', 'description')
  search_exact_fields = ('status',)
  search_uuid_fields = ('id', 'tenant_id', 'user_id')
  ordering_fields = ('id', 'tenant_id', 'user_id', 'title', 'description', 'price', 'status', 'due_date', 'is_active', 'created_at', 'updated_at', 'deleted_at')
  default_ordering = '-created_at'
