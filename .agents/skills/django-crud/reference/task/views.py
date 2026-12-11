from mod.tsk.tsk.filter import TaskFilter
from mod.tsk.tsk.models import Task
from mod.tsk.tsk.serializers import TaskSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreateView, BaseDeleteView, BaseDetailView, BaseListView, BaseRestoreView, BaseUpdateView


@ordering_schema
class ListTaskView(BaseListView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_list()
  filter_class = TaskFilter


class DetailTaskView(BaseDetailView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_detail()


class CreateTaskView(BaseCreateView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_create()
  response_serializer_class = TaskSerializer.as_detail()


class UpdateTaskView(BaseUpdateView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_update()
  response_serializer_class = TaskSerializer.as_detail()


class DeleteTaskView(BaseDeleteView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_delete()
  response_serializer_class = TaskSerializer.as_detail()


class RestoreTaskView(BaseRestoreView):
  queryset = Task.objects.all()
  serializer_class = TaskSerializer.as_restore()
  response_serializer_class = TaskSerializer.as_detail()
