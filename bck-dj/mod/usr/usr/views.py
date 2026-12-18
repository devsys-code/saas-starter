from rest_framework.exceptions import PermissionDenied

from mod.usr.usr.models import User
from mod.usr.usr.serializers import UserSerializer
from utl.views import BaseDetail, BaseUpdate


def _assert_self_user(request, instance):
  ctx = getattr(request, 'tenant_context', None)
  if ctx is not None and str(instance.id) != str(ctx.user_id):
    raise PermissionDenied('You can only access or update your own user.')


class DetailUserView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_detail()

  def get_object(self):
    obj = super().get_object()
    _assert_self_user(self.request, obj)
    return obj


class UpdateUserView(BaseUpdate):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  queryset = User.objects.all()
  serializer_class = UserSerializer.as_self_update()
  response_serializer_class = UserSerializer.as_detail()

  def update(self, request, *args, **kwargs):
    ctx = getattr(request, 'tenant_context', None)
    if ctx is not None and str(kwargs.get('id')) != str(ctx.user_id):
      raise PermissionDenied('You can only access or update your own user.')
    return super().update(request, *args, **kwargs)
