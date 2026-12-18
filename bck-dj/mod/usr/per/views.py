from mod.usr.per.filter import PersonFilter
from mod.usr.per.models import Person
from mod.usr.per.serializers import PersonSerializer
from utl.decorators import ordering_schema
from utl.views import BaseCreate, BaseDelete, BaseDetail, BaseList, BaseRestore, BaseUpdate


@ordering_schema
class ListPersonView(BaseList):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'user__tenant_id'
  member_field = 'user_id'
  queryset = Person.objects.select_related('user').all()
  serializer_class = PersonSerializer.as_list()
  filter_class = PersonFilter


class DetailPersonView(BaseDetail):
  allowed_roles = ('tenant', 'admin', 'member', 'viewer')
  tenant_field = 'user__tenant_id'
  member_field = 'user_id'
  queryset = Person.objects.select_related('user').all()
  serializer_class = PersonSerializer.as_detail()


class CreatePersonView(BaseCreate):
  allowed_roles = ('tenant', 'admin')
  serializer_class = PersonSerializer.as_create()
  response_serializer_class = PersonSerializer.as_detail()


class UpdatePersonView(BaseUpdate):
  allowed_roles = ('tenant', 'admin', 'member')
  tenant_field = 'user__tenant_id'
  member_field = 'user_id'
  queryset = Person.objects.select_related('user').all()
  serializer_class = PersonSerializer.as_update()
  response_serializer_class = PersonSerializer.as_detail()


class DeletePersonView(BaseDelete):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'user__tenant_id'
  queryset = Person.objects.select_related('user').all()
  serializer_class = PersonSerializer.as_delete()
  response_serializer_class = PersonSerializer.as_detail()


class RestorePersonView(BaseRestore):
  allowed_roles = ('tenant', 'admin')
  tenant_field = 'user__tenant_id'
  queryset = Person.objects.select_related('user').all()
  serializer_class = PersonSerializer.as_restore()
  response_serializer_class = PersonSerializer.as_detail()
