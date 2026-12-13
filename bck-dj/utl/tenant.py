from contextvars import ContextVar
from dataclasses import dataclass
import uuid

from drf_spectacular.extensions import OpenApiAuthenticationExtension
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied, ValidationError
from rest_framework.permissions import BasePermission

from utl.security import verify_jwt


@dataclass(frozen=True)
class TenantContext:
  user_id: str
  tenant_id: str
  email: str
  role: str
  requested_tenant_id: str | None = None


_tenant_ctx: ContextVar[TenantContext | None] = ContextVar('tenant_ctx', default=None)


def get_tenant_context() -> TenantContext | None:
  return _tenant_ctx.get()


class TenantPrincipal:
  def __init__(self, ctx: TenantContext) -> None:
    self.ctx = ctx
    self.is_authenticated = True
    self.is_staff = False
    self.id = ctx.user_id


class BearerJwtAuthentication(BaseAuthentication):
  keyword = 'Bearer'

  def authenticate(self, request):
    auth = request.META.get('HTTP_AUTHORIZATION', '')
    if not auth or not auth.startswith('Bearer '):
      _tenant_ctx.set(None)
      return None
    token = auth[7:].strip()
    claims = verify_jwt(token)
    if not claims:
      raise AuthenticationFailed('Invalid or expired token.')

    requested_tenant_id = request.META.get('HTTP_X_TENANT_ID')
    if requested_tenant_id:
      try:
        uuid.UUID(requested_tenant_id)
      except ValueError as exc:
        raise PermissionDenied('Invalid X-Tenant-ID header.') from exc

    from mod.usr.usr.models import User

    user = (
      User.objects.select_related('tenant')
      .filter(id=claims['sub'], is_active=True, deleted_at__isnull=True)
      .first()
    )
    if not user or not user.tenant.is_active or user.tenant.deleted_at is not None:
      raise AuthenticationFailed('User or tenant is inactive.')

    if user.role != 'tenant' and requested_tenant_id and requested_tenant_id != str(user.tenant_id):
      raise PermissionDenied('Cross-tenant access denied.')

    ctx = TenantContext(
      user_id=str(user.id),
      tenant_id=str(user.tenant_id),
      email=user.email,
      role=user.role,
      requested_tenant_id=requested_tenant_id,
    )
    request.tenant_context = ctx
    _tenant_ctx.set(ctx)
    return (TenantPrincipal(ctx), token)

  def authenticate_header(self, request):
    return 'Bearer'


class BearerJwtAuthenticationScheme(OpenApiAuthenticationExtension):
  target_class = 'utl.tenant.BearerJwtAuthentication'
  name = 'BearerAuth'

  def get_security_definition(self, auto_schema):
    return {
      'type': 'http',
      'scheme': 'bearer',
      'bearerFormat': 'JWT',
    }


def has_deleted_at_filter(query_params) -> bool:
  return any(
    (key == 'deleted_at' or key.startswith('deleted_at__')) and bool(str(val).strip())
    for key, val in query_params.items()
  )


def requests_deleted(query_params) -> bool:
  raw_is_active = query_params.get('is_active')
  if raw_is_active is not None and str(raw_is_active).strip().lower() in {'false', '0', 'no'}:
    return True
  return has_deleted_at_filter(query_params)


class RolePermission(BasePermission):
  def has_permission(self, request, view):
    ctx: TenantContext | None = getattr(request, 'tenant_context', None)
    if ctx is None:
      return False
    allowed_roles = getattr(view, 'allowed_roles', None)
    if allowed_roles and ctx.role not in allowed_roles:
      return False
    if ctx.role in ('member', 'viewer') and requests_deleted(request.query_params):
      raise PermissionDenied('Access to deleted records is restricted.')
    return True


def resolve_tenant_scope(ctx: TenantContext) -> str | None:
  if ctx.role == 'tenant':
    return ctx.requested_tenant_id
  if ctx.requested_tenant_id and ctx.requested_tenant_id != ctx.tenant_id:
    raise PermissionDenied('Cross-tenant access denied.')
  return ctx.tenant_id


class TenantScopeMixin:
  tenant_field: str | None = None
  member_field: str | None = None

  def scope_queryset(self, qs):
    ctx = getattr(self.request, 'tenant_context', None) or get_tenant_context()
    if ctx is None:
      return qs
    if self.tenant_field:
      tenant_id = resolve_tenant_scope(ctx)
      if tenant_id:
        qs = qs.filter(**{self.tenant_field: tenant_id})
    if self.member_field and ctx.role == 'member':
      qs = qs.filter(**{self.member_field: ctx.user_id})
    return qs


def assert_assignable_role(
  ctx: TenantContext | None,
  role: str | None,
  forbidden_roles: tuple[str, ...] = (),
  *,
  target_user_id: str | None = None,
  current_role: str | None = None,
) -> None:
  if ctx is None or ctx.role == 'tenant':
    return
  if forbidden_roles:
    if role in forbidden_roles:
      raise PermissionDenied('Only global tenant role can assign this role.')
    if current_role in forbidden_roles and role is not None and role != current_role:
      raise PermissionDenied('Only global tenant role can modify this role.')
  if target_user_id is not None and str(target_user_id) == str(ctx.user_id):
    if role is not None and role != current_role:
      raise PermissionDenied('You cannot change your own role.')


def resolve_target_tenant_id(ctx: TenantContext | None, validated_data: dict, instance=None) -> str | None:
  tenant_obj = validated_data.get('tenant')
  if tenant_obj is not None:
    return str(tenant_obj.id)
  if instance is not None and hasattr(instance, 'tenant_id'):
    return str(instance.tenant_id)
  if ctx is not None:
    return resolve_tenant_scope(ctx) or ctx.tenant_id
  return None


def validate_related_tenant_fields(
  ctx: TenantContext | None,
  validated_data: dict,
  fields: tuple[str, ...],
  instance=None,
) -> None:
  if not fields or ctx is None:
    return
  tenant_id = resolve_target_tenant_id(ctx, validated_data, instance=instance)
  if not tenant_id:
    return
  for field in fields:
    rel_obj = validated_data.get(field)
    if rel_obj is not None and str(rel_obj.tenant_id) != str(tenant_id):
      raise ValidationError({f'{field}_id': f'{field.capitalize()} does not belong to current tenant.'})
