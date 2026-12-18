from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from mod.usr.per.models import Person
from mod.usr.usr.serializers import UserSerializer
from mod.usr.usr.util import (
  assert_user_role_change,
  validate_unique_email,
  validate_user_delete,
)
from utl.tenant import assert_assignable_role, resolve_target_tenant_id


def create_person_with_user(validated_data: dict, request=None) -> Person:
  if validated_data.get('user') is not None:
    return Person.objects.create(**validated_data)

  ctx = getattr(request, 'tenant_context', None) if request else None
  tenant_id_raw = validated_data.pop('tenant_id', None)
  email = validated_data.pop('email', None)
  password = validated_data.pop('password', None)
  role = validated_data.pop('role', 'member')

  if not email or not password:
    raise ValidationError({'email': ['email and password are required.']})

  target_tenant_id = resolve_target_tenant_id(ctx, {'tenant': tenant_id_raw} if tenant_id_raw else {})
  if not target_tenant_id:
    raise ValidationError({'tenant_id': ['tenant_id is required.']})
  if ctx is not None:
    assert_assignable_role(ctx, role, ('tenant',))

  normalized_email = validate_unique_email(target_tenant_id, email)

  with transaction.atomic():
    user_serializer = UserSerializer.as_create()(data={
      'tenant_id': str(target_tenant_id),
      'email': normalized_email,
      'password': password,
      'role': role,
    })
    user_serializer.is_valid(raise_exception=True)
    user = user_serializer.save()
    return Person.objects.create(user=user, **validated_data)


def update_person_with_user(instance: Person, validated_data: dict, request=None) -> Person:
  ctx = getattr(request, 'tenant_context', None) if request else None
  user_fields = {k: validated_data.pop(k) for k in ('email', 'password', 'role') if k in validated_data}
  has_user_updates = any(v is not None for v in user_fields.values())

  if ctx is not None and ctx.role == 'member' and has_user_updates:
    raise PermissionDenied('Only admins can update user email, role, or password from person management.')

  with transaction.atomic():
    if has_user_updates:
      user = instance.user
      assert_user_role_change(ctx, user, user_fields.get('role'))
      if user_fields.get('email') is not None:
        validate_unique_email(user.tenant_id, user_fields['email'], exclude_user_id=user.id)
      user_payload = {k: v for k, v in user_fields.items() if v is not None}
      user_serializer = UserSerializer.as_update()(user, data=user_payload, partial=True)
      user_serializer.is_valid(raise_exception=True)
      user_serializer.save()

    for attr, value in validated_data.items():
      setattr(instance, attr, value)
    if validated_data:
      instance.save(update_fields=[*validated_data.keys(), 'updated_at'])
    return instance


def delete_person_with_user(instance: Person, request=None) -> Person:
  ctx = getattr(request, 'tenant_context', None) if request else None
  user = instance.user
  validate_user_delete(ctx, user)
  now = timezone.now()
  with transaction.atomic():
    user.is_active = False
    user.deleted_at = now
    user.save(update_fields=['is_active', 'deleted_at', 'updated_at'])
    instance.is_active = False
    instance.deleted_at = now
    instance.save(update_fields=['is_active', 'deleted_at', 'updated_at'])
  return instance


def restore_person_with_user(instance: Person, request=None) -> Person:
  _ = request
  with transaction.atomic():
    user = instance.user
    user.is_active = True
    user.deleted_at = None
    user.save(update_fields=['is_active', 'deleted_at', 'updated_at'])
    instance.is_active = True
    instance.deleted_at = None
    instance.save(update_fields=['is_active', 'deleted_at', 'updated_at'])
  return instance
