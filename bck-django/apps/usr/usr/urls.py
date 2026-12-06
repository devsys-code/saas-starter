from apps.usr.usr.views import UserViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths('user', UserViewSet)
