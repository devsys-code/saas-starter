from django.urls import path

from mod.fin.rat.views import (
  CreateExchangeRateView,
  DeleteExchangeRateView,
  DetailExchangeRateView,
  ListExchangeRateView,
  RestoreExchangeRateView,
  UpdateExchangeRateView,
)

urlpatterns = [
  path('exchange-rate/', ListExchangeRateView.as_view(), name='listExchangeRate'),
  path('exchange-rate/create/', CreateExchangeRateView.as_view(), name='createExchangeRate'),
  path('exchange-rate/<str:id>/', DetailExchangeRateView.as_view(), name='detailExchangeRate'),
  path('exchange-rate/<str:id>/update/', UpdateExchangeRateView.as_view(), name='updateExchangeRate'),
  path('exchange-rate/<str:id>/delete/', DeleteExchangeRateView.as_view(), name='deleteExchangeRate'),
  path('exchange-rate/<str:id>/restore/', RestoreExchangeRateView.as_view(), name='restoreExchangeRate'),
]
