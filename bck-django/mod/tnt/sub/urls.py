from mod.tnt.sub.views import SubscriptionViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("subscription", SubscriptionViewSet)
