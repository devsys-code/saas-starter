from django.urls import path

from mod.usr.usr.views import (
  CreateUserView,
  DeleteUserView,
  DetailUserView,
  ListUserView,
  RestoreUserView,
  UpdateUserView,
)

urlpatterns = [
  path('user/', ListUserView.as_view(), name='listUser'),
  path('user/create/', CreateUserView.as_view(), name='createUser'),
  path('user/<str:id>/', DetailUserView.as_view(), name='detailUser'),
  path('user/<str:id>/update/', UpdateUserView.as_view(), name='updateUser'),
  path('user/<str:id>/delete/', DeleteUserView.as_view(), name='deleteUser'),
  path('user/<str:id>/restore/', RestoreUserView.as_view(), name='restoreUser'),
]
