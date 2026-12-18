from mod.sub.sub.filter import SubscriptionFilter
from mod.sub.sub.models import Subscription
from mod.sub.sub.serializers import SubscriptionSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListSubscriptionView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  queryset = Subscription.objects.all()
  serializer_class = SubscriptionSerializer.as_list()
  filter_class = SubscriptionFilter


class DetailSubscriptionView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'tenant_id'
  queryset = Subscription.objects.all()
  serializer_class = SubscriptionSerializer.as_detail()


class CreateSubscriptionView(BaseCreate):
  allowed_roles = ('tenant', 'admin')
  inject_tenant = True
  serializer_class = SubscriptionSerializer.as_create()
  response_serializer_class = SubscriptionSerializer.as_detail()


class UpdateSubscriptionView(BaseUpdate):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = Subscription.objects.all()
  serializer_class = SubscriptionSerializer.as_update()
  response_serializer_class = SubscriptionSerializer.as_detail()


class DeleteSubscriptionView(BaseDelete):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = Subscription.objects.all()
  serializer_class = SubscriptionSerializer.as_delete()
  response_serializer_class = SubscriptionSerializer.as_detail()


class RestoreSubscriptionView(BaseRestore):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'tenant_id'
  queryset = Subscription.objects.all()
  serializer_class = SubscriptionSerializer.as_restore()
  response_serializer_class = SubscriptionSerializer.as_detail()
