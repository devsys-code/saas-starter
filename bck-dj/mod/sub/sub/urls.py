from django.urls import path

from mod.sub.sub.views import (
  CreateSubscriptionView,
  DeleteSubscriptionView,
  DetailSubscriptionView,
  ListSubscriptionView,
  RestoreSubscriptionView,
  UpdateSubscriptionView,
)

urlpatterns = [
  path('subscription/', ListSubscriptionView.as_view(), name='listSubscription'),
  path('subscription/create/', CreateSubscriptionView.as_view(), name='createSubscription'),
  path('subscription/<str:id>/', DetailSubscriptionView.as_view(), name='detailSubscription'),
  path('subscription/<str:id>/update/', UpdateSubscriptionView.as_view(), name='updateSubscription'),
  path('subscription/<str:id>/delete/', DeleteSubscriptionView.as_view(), name='deleteSubscription'),
  path('subscription/<str:id>/restore/', RestoreSubscriptionView.as_view(), name='restoreSubscription'),
]
