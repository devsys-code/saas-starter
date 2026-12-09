from django.urls import path

from mod.fin.fxr.views import ExchangeRateLatestView, ExchangeRateViewSet
from utl.urls import crud_paths

urlpatterns = [
    path("exchange-rate/latest", ExchangeRateLatestView.as_view(), name="exchange-rate-latest"),
    *crud_paths("exchange-rate", ExchangeRateViewSet),
]
