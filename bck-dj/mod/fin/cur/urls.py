from django.urls import path

from mod.fin.cur.views import (
  CreateCurrencyView,
  DeleteCurrencyView,
  DetailCurrencyView,
  ListCurrencyView,
  RestoreCurrencyView,
  UpdateCurrencyView,
)

urlpatterns = [
  path('currency/', ListCurrencyView.as_view(), name='listCurrency'),
  path('currency/create/', CreateCurrencyView.as_view(), name='createCurrency'),
  path('currency/<str:id>/', DetailCurrencyView.as_view(), name='detailCurrency'),
  path('currency/<str:id>/update/', UpdateCurrencyView.as_view(), name='updateCurrency'),
  path('currency/<str:id>/delete/', DeleteCurrencyView.as_view(), name='deleteCurrency'),
  path('currency/<str:id>/restore/', RestoreCurrencyView.as_view(), name='restoreCurrency'),
]
