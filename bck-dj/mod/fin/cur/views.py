from mod.fin.cur.filter import CurrencyFilter
from mod.fin.cur.models import Currency
from mod.fin.cur.serializers import CurrencySerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListCurrencyView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  queryset = Currency.objects.all()
  serializer_class = CurrencySerializer.as_list()
  filter_class = CurrencyFilter


class DetailCurrencyView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  queryset = Currency.objects.all()
  serializer_class = CurrencySerializer.as_detail()


class CreateCurrencyView(BaseCreate):
  allowed_roles = ('tenant',)
  serializer_class = CurrencySerializer.as_create()
  response_serializer_class = CurrencySerializer.as_detail()


class UpdateCurrencyView(BaseUpdate):
  allowed_roles = ('tenant',)
  queryset = Currency.objects.all()
  serializer_class = CurrencySerializer.as_update()
  response_serializer_class = CurrencySerializer.as_detail()


class DeleteCurrencyView(BaseDelete):
  allowed_roles = ('tenant',)
  queryset = Currency.objects.all()
  serializer_class = CurrencySerializer.as_delete()
  response_serializer_class = CurrencySerializer.as_detail()


class RestoreCurrencyView(BaseRestore):
  allowed_roles = ('tenant',)
  queryset = Currency.objects.all()
  serializer_class = CurrencySerializer.as_restore()
  response_serializer_class = CurrencySerializer.as_detail()
