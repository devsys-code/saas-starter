from apps.fin.cur.views import CurrencyViewSet
from apps.utl.urls import crud_paths

urlpatterns = crud_paths("currency", CurrencyViewSet)
