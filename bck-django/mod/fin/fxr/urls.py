from django.urls import path

from mod.fin.fxr.views import (
    ExchangeRateCreateView,
    ExchangeRateDeleteView,
    ExchangeRateDetailView,
    ExchangeRateLatestView,
    ExchangeRateListView,
    ExchangeRateRestoreView,
    ExchangeRateUpdateView,
)
from utl.urls import crud_paths

urlpatterns = [
    path("exchange-rate/latest", ExchangeRateLatestView.as_view(), name="exchange-rate-latest"),
    *crud_paths(
        "exchange-rate",
        list_view=ExchangeRateListView,
        detail_view=ExchangeRateDetailView,
        create_view=ExchangeRateCreateView,
        update_view=ExchangeRateUpdateView,
        delete_view=ExchangeRateDeleteView,
        restore_view=ExchangeRateRestoreView,
    ),
]
