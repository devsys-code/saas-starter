from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import AccessToken

from apps.usr.usr.models import User
from apps.uth.uth.tokens import _active_user


class JwtAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header:
            return None
        scheme, _, raw = header.partition(" ")
        if scheme.lower() != "bearer" or not raw.strip():
            raise AuthenticationFailed("Invalid token")
        try:
            token = AccessToken(raw.strip())
        except TokenError as exc:
            raise AuthenticationFailed("Invalid token") from exc
        if token.get("token_type") != "access":
            raise AuthenticationFailed("Invalid token")
        user = (
            User.objects.select_related("tenant")
            .filter(id=token.get("user_id"), is_active=True, deleted_at__isnull=True)
            .first()
        )
        if user is None or not _active_user(user):
            raise AuthenticationFailed("Invalid token")
        return (user, token)

    def authenticate_header(self, request):
        return "Bearer"


class JwtAuthenticationScheme(OpenApiAuthenticationExtension):
    target_class = "apps.uth.uth.authentication.JwtAuthentication"
    name = "bearerAuth"

    def get_security_definition(self, auto_schema):
        return {"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}
