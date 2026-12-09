from apps.tsk.tsk.views import TaskViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths("task", TaskViewSet)
