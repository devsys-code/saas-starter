from apps.tnt.tnt.views import TenantViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths("tenant", TenantViewSet)
