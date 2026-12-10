"""
URL configuration for cnf project.
"""
from django.contrib import admin
from django.urls import path
from drf_spectacular.views import (
  SpectacularAPIView,
  SpectacularRedocView,
  SpectacularSwaggerView,
)

from .views import welcome_view

urlpatterns = [
  path('', welcome_view, name='welcome'),
  path('admin/', admin.site.urls),
  path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
  path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
  path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
