from django.urls import path

from mod.usr.per.views import (
  CreatePersonView,
  DeletePersonView,
  DetailPersonView,
  ListPersonView,
  RestorePersonView,
  UpdatePersonView,
)

urlpatterns = [
  path('person/', ListPersonView.as_view(), name='listPerson'),
  path('person/create/', CreatePersonView.as_view(), name='createPerson'),
  path('person/<str:id>/', DetailPersonView.as_view(), name='detailPerson'),
  path('person/<str:id>/update/', UpdatePersonView.as_view(), name='updatePerson'),
  path('person/<str:id>/delete/', DeletePersonView.as_view(), name='deletePerson'),
  path('person/<str:id>/restore/', RestorePersonView.as_view(), name='restorePerson'),
]
