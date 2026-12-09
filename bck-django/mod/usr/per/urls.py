from mod.usr.per.views import PersonViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("person", PersonViewSet)
