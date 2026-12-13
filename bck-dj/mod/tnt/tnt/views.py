from rest_framework.permissions import AllowAny
from rest_framework.throttling import ScopedRateThrottle

from mod.tnt.tnt.filter import TenantFilter
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.serializers import TenantSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListTenantView(BaseList):
  allowed_roles = ('tenant',)
  queryset = Tenant.objects.all()
  serializer_class = TenantSerializer.as_list()
  filter_class = TenantFilter


class DetailTenantView(BaseDetail):
  allowed_roles = ('tenant',)
  queryset = Tenant.objects.all()
  serializer_class = TenantSerializer.as_detail()


class CreateTenantView(BaseCreate):
  authentication_classes = []
  permission_classes = [AllowAny]
  throttle_classes = [ScopedRateThrottle]
  throttle_scope = 'login'
  serializer_class = TenantSerializer.as_create()
  response_serializer_class = TenantSerializer.as_detail()


class UpdateTenantView(BaseUpdate):
  allowed_roles = ('tenant',)
  queryset = Tenant.objects.all()
  serializer_class = TenantSerializer.as_update()
  response_serializer_class = TenantSerializer.as_detail()


class DeleteTenantView(BaseDelete):
  allowed_roles = ('tenant',)
  queryset = Tenant.objects.all()
  serializer_class = TenantSerializer.as_delete()
  response_serializer_class = TenantSerializer.as_detail()


class RestoreTenantView(BaseRestore):
  allowed_roles = ('tenant',)
  queryset = Tenant.objects.all()
  serializer_class = TenantSerializer.as_restore()
  response_serializer_class = TenantSerializer.as_detail()
