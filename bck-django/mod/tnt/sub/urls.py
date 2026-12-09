from mod.tnt.sub.views import (
    SubscriptionCreateView,
    SubscriptionDeleteView,
    SubscriptionDetailView,
    SubscriptionListView,
    SubscriptionRestoreView,
    SubscriptionUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "subscription",
    list_view=SubscriptionListView,
    detail_view=SubscriptionDetailView,
    create_view=SubscriptionCreateView,
    update_view=SubscriptionUpdateView,
    delete_view=SubscriptionDeleteView,
    restore_view=SubscriptionRestoreView,
)
