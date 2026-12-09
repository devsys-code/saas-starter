from django.urls import path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.permissions import AllowAny

from apps.fin.cur.urls import urlpatterns as cur_urls
from apps.fin.fxr.urls import urlpatterns as fxr_urls
from apps.sed.sed.views import ResetView, SeedView
from apps.tnt.pay.urls import urlpatterns as pay_urls
from apps.tnt.sub.urls import urlpatterns as sub_urls
from apps.tnt.tnt.urls import urlpatterns as tnt_urls
from apps.tsk.tsk.urls import urlpatterns as tsk_urls
from apps.usr.per.urls import urlpatterns as per_urls
from apps.usr.usr.urls import urlpatterns as usr_urls
from apps.uth.uth.views import LoginView, LogoutView, MeView, MyTenantView, RefreshView
from apps.utl.views import HealthView, WelcomeView


class PublicSchemaView(SpectacularAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]


class PublicSwaggerView(SpectacularSwaggerView):
    authentication_classes = []
    permission_classes = [AllowAny]


urlpatterns = [
    path("", WelcomeView.as_view(), name="welcome"),
    path("health", HealthView.as_view(), name="health"),
    path("api/schema", PublicSchemaView.as_view(), name="schema"),
    path("api", PublicSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("auth/login", LoginView.as_view(), name="auth-login"),
    path("auth/refresh", RefreshView.as_view(), name="auth-refresh"),
    path("auth/logout", LogoutView.as_view(), name="auth-logout"),
    path("auth/me", MeView.as_view(), name="auth-me"),
    path("auth/tenant", MyTenantView.as_view(), name="auth-tenant"),
    path("seed", SeedView.as_view(), name="seed"),
    path("reset", ResetView.as_view(), name="reset"),
    *cur_urls,
    *fxr_urls,
    *tnt_urls,
    *sub_urls,
    *pay_urls,
    *usr_urls,
    *per_urls,
    *tsk_urls,
]
