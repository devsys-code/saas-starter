from django.urls import path

from mod.usr.usr.views import DetailUserView, UpdateUserView

urlpatterns = [
  path('user/<str:id>/', DetailUserView.as_view(), name='detailUser'),
  path('user/<str:id>/update/', UpdateUserView.as_view(), name='updateUser'),
]
