from mod.tsk.tsk.views import (
    TaskCreateView,
    TaskDeleteView,
    TaskDetailView,
    TaskListView,
    TaskRestoreView,
    TaskUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "task",
    list_view=TaskListView,
    detail_view=TaskDetailView,
    create_view=TaskCreateView,
    update_view=TaskUpdateView,
    delete_view=TaskDeleteView,
    restore_view=TaskRestoreView,
)
