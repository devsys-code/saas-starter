from rest_framework.exceptions import PermissionDenied, ValidationError

from mod.usr.usr.filter import UserFilter
from mod.usr.usr.models import User
from mod.usr.usr.serializers import UserSerializer
from utl.decorators import ordering_schema
from utl.tenant import assert_assignable_role, resolve_target_tenant_id
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListUserView(BaseList):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_list()
  filter_class = UserFilter


class DetailUserView(BaseDetail):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_detail()


class CreateUserView(BaseCreate):
  allowed_roles = ('tenant', 'admin')
  inject_tenant = True
  non_tenant_forbidden_roles = ('tenant',)
  serializer_class = UserSerializer.as_create()
  response_serializer_class = UserSerializer.as_detail()

  def perform_create(self, serializer):
    ctx = getattr(self.request, 'tenant_context', None)
    tenant_id = resolve_target_tenant_id(ctx, serializer.validated_data)
    email = serializer.validated_data.get('email')
    if tenant_id and email and User.objects.filter(tenant_id=tenant_id, email=email).exists():
      raise ValidationError({'email': ['Ya existe un usuario con este email en este tenant.']})
    return super().perform_create(serializer)


class UpdateUserView(BaseUpdate):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  non_tenant_forbidden_roles = ('tenant',)
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_update()
  response_serializer_class = UserSerializer.as_detail()

  def perform_update(self, serializer, instance):
    ctx = getattr(self.request, 'tenant_context', None)
    if ctx is not None and 'role' in serializer.validated_data:
      assert_assignable_role(
        ctx,
        serializer.validated_data.get('role'),
        self.non_tenant_forbidden_roles,
        target_user_id=str(instance.id),
        current_role=getattr(instance, 'role', None),
      )
    if 'email' in serializer.validated_data:
      email = serializer.validated_data['email']
      if User.objects.filter(tenant_id=instance.tenant_id, email=email).exclude(id=instance.id).exists():
        raise ValidationError({'email': ['Ya existe un usuario con este email en este tenant.']})
    if instance.role == 'admin' and 'role' in serializer.validated_data and serializer.validated_data['role'] != 'admin':
      has_other_admin = (
        User.objects.filter(
          tenant_id=instance.tenant_id,
          role='admin',
          is_active=True,
          deleted_at__isnull=True,
        )
        .exclude(id=instance.id)
        .exists()
      )
      if not has_other_admin:
        raise ValidationError({'role': ['Cannot downgrade the last active admin of the tenant.']})
    return super().perform_update(serializer, instance)


class DeleteUserView(BaseDelete):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_delete()
  response_serializer_class = UserSerializer.as_detail()

  def perform_delete(self, instance):
    ctx = getattr(self.request, 'tenant_context', None)
    if ctx is not None and str(instance.id) == str(ctx.user_id):
      raise PermissionDenied('You cannot delete your own user.')
    if instance.role == 'admin':
      has_other_admin = (
        User.objects.filter(
          tenant_id=instance.tenant_id,
          role='admin',
          is_active=True,
          deleted_at__isnull=True,
        )
        .exclude(id=instance.id)
        .exists()
      )
      if not has_other_admin:
        raise ValidationError({'detail': 'Cannot delete the last active admin of the tenant.'})
    return super().perform_delete(instance)


class RestoreUserView(BaseRestore):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_restore()
  response_serializer_class = UserSerializer.as_detail()
