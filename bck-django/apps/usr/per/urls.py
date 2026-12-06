from apps.usr.per.views import PersonViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths('person', PersonViewSet)
