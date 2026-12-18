from rest_framework.exceptions import PermissionDenied, ValidationError

from mod.usr.usr.models import User
from utl.tenant import assert_assignable_role


def validate_unique_email(tenant_id, email: str, exclude_user_id=None) -> str:
  normalized = email.strip().lower()
  qs = User.objects.filter(tenant_id=tenant_id, email=normalized)
  if exclude_user_id is not None:
    qs = qs.exclude(id=exclude_user_id)
  if qs.exists():
    raise ValidationError({'email': ['Ya existe un usuario con este email en este tenant.']})
  return normalized


def validate_last_admin_demotion(user: User, next_role: str | None) -> None:
  if user.role != 'admin' or next_role is None or next_role == 'admin':
    return
  has_other_admin = (
    User.objects.filter(
      tenant_id=user.tenant_id,
      role='admin',
      is_active=True,
      deleted_at__isnull=True,
    )
    .exclude(id=user.id)
    .exists()
  )
  if not has_other_admin:
    raise ValidationError({'role': ['Cannot downgrade the last active admin of the tenant.']})


def validate_user_delete(ctx, user: User) -> None:
  if ctx is not None and str(user.id) == str(ctx.user_id):
    raise PermissionDenied('You cannot delete your own user.')
  if user.role == 'admin':
    has_other_admin = (
      User.objects.filter(
        tenant_id=user.tenant_id,
        role='admin',
        is_active=True,
        deleted_at__isnull=True,
      )
      .exclude(id=user.id)
      .exists()
    )
    if not has_other_admin:
      raise ValidationError({'detail': 'Cannot delete the last active admin of the tenant.'})


def assert_user_role_change(ctx, user: User, next_role: str | None) -> None:
  if ctx is not None and next_role is not None:
    assert_assignable_role(
      ctx,
      next_role,
      ('tenant',),
      target_user_id=str(user.id),
      current_role=user.role,
    )
  validate_last_admin_demotion(user, next_role)
