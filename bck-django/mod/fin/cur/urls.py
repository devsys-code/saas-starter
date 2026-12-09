from mod.fin.cur.views import CurrencyViewSet
from utl.urls import crud_paths

urlpatterns = crud_paths("currency", CurrencyViewSet)
