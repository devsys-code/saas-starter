from apps.tnt.pay.views import PaymentViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths('payment', PaymentViewSet)
