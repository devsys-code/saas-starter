from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from mod.tnt.tnt.models import Tenant
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from mod.uth.uth.serializers import LoginSerializer, LogoutResponseSerializer
from utl.security import hash_password, sign_jwt, verify_password

DUMMY_PASSWORD_HASH = hash_password('dummy-timing-password')


def build_tenant_user_payload(tenant: Tenant, user: User, person: Person | None) -> dict:
  return {
    'tenant': {
      'id': str(tenant.id),
      'name': tenant.name,
      'slug': tenant.slug,
      'is_active': tenant.is_active,
    },
    'user': {
      'id': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
      'is_active': user.is_active,
      'person': {
        'id': str(person.id),
        'first_name': person.first_name,
        'last_name': person.last_name,
        'phone': person.phone,
      } if person else None,
    },
  }


def build_auth_payload(tenant: Tenant, user: User, person: Person | None) -> dict:
  token = sign_jwt({
    'sub': str(user.id),
    'tenant_id': str(tenant.id),
    'email': user.email,
    'role': user.role,
  })
  return {
    'access_token': token,
    'token_type': 'Bearer',
    **build_tenant_user_payload(tenant, user, person),
  }


class LoginView(APIView):
  authentication_classes = []
  permission_classes = [AllowAny]
  throttle_classes = [ScopedRateThrottle]
  throttle_scope = 'login'
  serializer_class = LoginSerializer

  def post(self, request):
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data
    email = data['email'].strip().lower()
    slug = (data.get('tenant_slug') or '').strip().lower()

    qs = User.objects.select_related('tenant', 'person').filter(
      email=email,
      is_active=True,
      deleted_at__isnull=True,
      tenant__is_active=True,
      tenant__deleted_at__isnull=True,
    )
    if slug:
      qs = qs.filter(tenant__slug=slug)

    users = list(qs[:20])
    if not users:
      verify_password(data['password'], DUMMY_PASSWORD_HASH)
      raise AuthenticationFailed('Invalid credentials.')

    matched = [u for u in users if verify_password(data['password'], u.password)]
    if len(matched) != 1:
      raise AuthenticationFailed('Invalid credentials.')

    user = matched[0]
    person = getattr(user, 'person', None)
    return Response(build_auth_payload(user.tenant, user, person), status=status.HTTP_200_OK)


class LogoutView(APIView):
  permission_classes = [IsAuthenticated]
  serializer_class = LogoutResponseSerializer

  def post(self, _request):
    return Response({'ok': True, 'message': 'Logged out.'}, status=status.HTTP_200_OK)


class MeView(APIView):
  permission_classes = [IsAuthenticated]
  serializer_class = LoginSerializer

  def get(self, request):
    ctx = request.tenant_context
    user = User.objects.select_related('tenant', 'person').filter(
      id=ctx.user_id,
      is_active=True,
      deleted_at__isnull=True,
    ).first()
    if not user or not user.tenant.is_active:
      raise AuthenticationFailed('User or tenant is inactive.')
    person = getattr(user, 'person', None)
    return Response({
      'tenant': {
        'id': str(user.tenant.id),
        'name': user.tenant.name,
        'slug': user.tenant.slug,
        'is_active': user.tenant.is_active,
      },
      'user': {
        'id': str(user.id),
        'tenant_id': str(user.tenant_id),
        'email': user.email,
        'role': user.role,
        'is_active': user.is_active,
        'person': {
          'id': str(person.id),
          'first_name': person.first_name,
          'last_name': person.last_name,
          'phone': person.phone,
        } if person else None,
      },
    })
