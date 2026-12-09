from mod.tnt.tnt.views import TenantViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("tenant", TenantViewSet)
