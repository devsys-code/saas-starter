from django.urls import path

from mod.sub.pay.views import (
  CreatePaymentView,
  DeletePaymentView,
  DetailPaymentView,
  ListPaymentView,
  RestorePaymentView,
  UpdatePaymentView,
)

urlpatterns = [
  path('payment/', ListPaymentView.as_view(), name='listPayment'),
  path('payment/create/', CreatePaymentView.as_view(), name='createPayment'),
  path('payment/<str:id>/', DetailPaymentView.as_view(), name='detailPayment'),
  path('payment/<str:id>/update/', UpdatePaymentView.as_view(), name='updatePayment'),
  path('payment/<str:id>/delete/', DeletePaymentView.as_view(), name='deletePayment'),
  path('payment/<str:id>/restore/', RestorePaymentView.as_view(), name='restorePayment'),
]
