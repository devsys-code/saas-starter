"""
URL configuration for cnf project.
"""
from django.conf import settings
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework.permissions import AllowAny, IsAdminUser

from .views import welcome_view

_docs_permissions = [AllowAny] if settings.DEBUG else [IsAdminUser]

urlpatterns = [
  path('', welcome_view, name='welcome'),
  path('admin/', admin.site.urls),
  path('api/schema/', SpectacularAPIView.as_view(permission_classes=_docs_permissions), name='schema'),
  path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema', permission_classes=_docs_permissions), name='swagger-ui'),
  path('api/redoc/', SpectacularRedocView.as_view(url_name='schema', permission_classes=_docs_permissions), name='redoc'),
  path('api/', include('mod.uth.uth.urls')),
  path('api/', include('mod.tnt.tnt.urls')),
  path('api/', include('mod.usr.usr.urls')),
  path('api/', include('mod.usr.per.urls')),
  path('api/', include('mod.tsk.tsk.urls')),
  path('api/', include('mod.fin.cur.urls')),
  path('api/', include('mod.fin.rat.urls')),
  path('api/', include('mod.sub.sub.urls')),
  path('api/', include('mod.sub.pay.urls')),
]

handler404 = 'utl.exceptions.json_404_handler'
handler500 = 'utl.exceptions.json_500_handler'
