from django.urls import path

from mod.tsk.tsk.views import CreateTaskView, DeleteTaskView, DetailTaskView, ListTaskView, RestoreTaskView, UpdateTaskView

urlpatterns = [
  path('task/', ListTaskView.as_view(), name='listTask'),
  path('task/create/', CreateTaskView.as_view(), name='createTask'),
  path('task/<str:id>/', DetailTaskView.as_view(), name='detailTask'),
  path('task/<str:id>/update/', UpdateTaskView.as_view(), name='updateTask'),
  path('task/<str:id>/delete/', DeleteTaskView.as_view(), name='deleteTask'),
  path('task/<str:id>/restore/', RestoreTaskView.as_view(), name='restoreTask'),
]
