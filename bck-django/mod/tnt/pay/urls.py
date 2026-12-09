from mod.tnt.pay.views import PaymentViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("payment", PaymentViewSet)
