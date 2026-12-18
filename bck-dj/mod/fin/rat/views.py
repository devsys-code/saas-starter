from mod.fin.rat.filter import ExchangeRateFilter
from mod.fin.rat.models import ExchangeRate
from mod.fin.rat.serializers import ExchangeRateSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListExchangeRateView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  queryset = ExchangeRate.objects.all()
  serializer_class = ExchangeRateSerializer.as_list()
  filter_class = ExchangeRateFilter


class DetailExchangeRateView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  queryset = ExchangeRate.objects.all()
  serializer_class = ExchangeRateSerializer.as_detail()


class CreateExchangeRateView(BaseCreate):
  allowed_roles = ('tenant',)
  serializer_class = ExchangeRateSerializer.as_create()
  response_serializer_class = ExchangeRateSerializer.as_detail()


class UpdateExchangeRateView(BaseUpdate):
  allowed_roles = ('tenant',)
  queryset = ExchangeRate.objects.all()
  serializer_class = ExchangeRateSerializer.as_update()
  response_serializer_class = ExchangeRateSerializer.as_detail()


class DeleteExchangeRateView(BaseDelete):
  allowed_roles = ('tenant',)
  queryset = ExchangeRate.objects.all()
  serializer_class = ExchangeRateSerializer.as_delete()
  response_serializer_class = ExchangeRateSerializer.as_detail()


class RestoreExchangeRateView(BaseRestore):
  allowed_roles = ('tenant',)
  queryset = ExchangeRate.objects.all()
  serializer_class = ExchangeRateSerializer.as_restore()
  response_serializer_class = ExchangeRateSerializer.as_detail()
