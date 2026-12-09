from mod.fin.cur.views import (
    CurrencyCreateView,
    CurrencyDeleteView,
    CurrencyDetailView,
    CurrencyListView,
    CurrencyRestoreView,
    CurrencyUpdateView,
)
from utl.urls import crud_paths

urlpatterns = crud_paths(
    "currency",
    list_view=CurrencyListView,
    detail_view=CurrencyDetailView,
    create_view=CurrencyCreateView,
    update_view=CurrencyUpdateView,
    delete_view=CurrencyDeleteView,
    restore_view=CurrencyRestoreView,
)
