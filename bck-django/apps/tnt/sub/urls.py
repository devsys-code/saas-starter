from apps.tnt.sub.views import SubscriptionViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths("subscription", SubscriptionViewSet)
