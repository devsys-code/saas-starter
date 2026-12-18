from mod.sub.pay.filter import PaymentFilter
from mod.sub.pay.models import Payment
from mod.sub.pay.serializers import PaymentSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListPaymentView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'subscription__tenant_id'
  queryset = Payment.objects.all()
  serializer_class = PaymentSerializer.as_list()
  filter_class = PaymentFilter


class DetailPaymentView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'subscription__tenant_id'
  queryset = Payment.objects.all()
  serializer_class = PaymentSerializer.as_detail()


class CreatePaymentView(BaseCreate):
  allowed_roles = ('tenant', 'admin')
  validate_related_tenant_fields = ('subscription',)
  serializer_class = PaymentSerializer.as_create()
  response_serializer_class = PaymentSerializer.as_detail()


class UpdatePaymentView(BaseUpdate):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'subscription__tenant_id'
  queryset = Payment.objects.all()
  serializer_class = PaymentSerializer.as_update()
  response_serializer_class = PaymentSerializer.as_detail()


class DeletePaymentView(BaseDelete):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'subscription__tenant_id'
  queryset = Payment.objects.all()
  serializer_class = PaymentSerializer.as_delete()
  response_serializer_class = PaymentSerializer.as_detail()


class RestorePaymentView(BaseRestore):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'subscription__tenant_id'
  queryset = Payment.objects.all()
  serializer_class = PaymentSerializer.as_restore()
  response_serializer_class = PaymentSerializer.as_detail()
