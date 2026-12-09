from mod.tsk.tsk.views import TaskViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("task", TaskViewSet)
