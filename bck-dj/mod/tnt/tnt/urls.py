from django.urls import path

from mod.tnt.tnt.views import (
  CreateTenantView,
  DeleteTenantView,
  DetailTenantView,
  ListTenantView,
  RestoreTenantView,
  UpdateTenantView,
)

urlpatterns = [
  path('tenant/', ListTenantView.as_view(), name='listTenant'),
  path('tenant/create/', CreateTenantView.as_view(), name='createTenant'),
  path('tenant/<str:id>/', DetailTenantView.as_view(), name='detailTenant'),
  path('tenant/<str:id>/update/', UpdateTenantView.as_view(), name='updateTenant'),
  path('tenant/<str:id>/delete/', DeleteTenantView.as_view(), name='deleteTenant'),
  path('tenant/<str:id>/restore/', RestoreTenantView.as_view(), name='restoreTenant'),
]
