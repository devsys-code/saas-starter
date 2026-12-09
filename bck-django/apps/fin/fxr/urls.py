from django.urls import path

from apps.fin.fxr.views import ExchangeRateViewSet
from apps.utl.urls import crud_paths

urlpatterns = [
    path("exchange-rate/latest", ExchangeRateViewSet.as_view({"get": "latest"}), name="exchange-rate-latest"),
    *crud_paths("exchange-rate", ExchangeRateViewSet),
]
