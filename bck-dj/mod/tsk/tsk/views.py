from mod.tsk.tsk.filter import TaskFilter
from mod.tsk.tsk.models import Task
from mod.tsk.tsk.serializers import TaskSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListTaskView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  member_field = 'user_id'
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_list()
  filter_class = TaskFilter


class DetailTaskView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  member_field = 'user_id'
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_detail()


class CreateTaskView(BaseCreate):
  allowed_roles = ('tenant', 'admin', 'member')
  tenant_field = 'tenant_id'
  member_field = 'user_id'
  inject_tenant = True
  inject_member_on_create = True
  validate_related_tenant_fields = ('user',)
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_create()
  response_serializer_class = TaskSerializer.as_detail()


class UpdateTaskView(BaseUpdate):
  allowed_roles = ('tenant', 'admin', 'member')
  tenant_field = 'tenant_id'
  member_field = 'user_id'
  validate_related_tenant_fields = ('user',)
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_update()
  response_serializer_class = TaskSerializer.as_detail()


class DeleteTaskView(BaseDelete):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_delete()
  response_serializer_class = TaskSerializer.as_detail()


class RestoreTaskView(BaseRestore):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_restore()
  response_serializer_class = TaskSerializer.as_detail()
