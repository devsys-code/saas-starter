from mod.tnt.tnt.views import (
    TenantCreateView,
    TenantDeleteView,
    TenantDetailView,
    TenantListView,
    TenantRestoreView,
    TenantUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "tenant",
    list_view=TenantListView,
    detail_view=TenantDetailView,
    create_view=TenantCreateView,
    update_view=TenantUpdateView,
    delete_view=TenantDeleteView,
    restore_view=TenantRestoreView,
)
