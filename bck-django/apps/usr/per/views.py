from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.usr.per.filters import PersonFilter
from apps.usr.per.models import Person
from apps.usr.per.serializers import PersonSerializer
from apps.utl.refs import assert_user_in_tenant
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id='person_list', tags=['person']),
    retrieve=extend_schema(operation_id='person_detail', tags=['person']),
    create=extend_schema(operation_id='person_create', tags=['person']),
    update=extend_schema(operation_id='person_update', tags=['person']),
    destroy=extend_schema(operation_id='person_delete', tags=['person']),
    restore=extend_schema(operation_id='person_restore', tags=['person']),
)
class PersonViewSet(CrudMixin, CrudModelViewSet):
    queryset = Person.objects.all()
    serializer_class = PersonSerializer
    filterset_class = PersonFilter
    entity_name = 'Person'
    policies = {
        'list': 'read',
        'retrieve': 'read',
        'create': 'write',
        'update': 'write',
        'destroy': 'adminOnly',
        'restore': 'adminOnly',
    }
    order_fields = (
        'id',
        'user_id',
        'first_name',
        'last_name',
        'phone',
        'is_active',
        'created_at',
        'updated_at',
        'deleted_at',
    )
    string_fields = ('first_name', 'last_name', 'phone')
    id_fields = ('user_id',)
    tenant_field = 'user__tenant_id'

    def validate_write(self, attrs, *, is_create, instance=None):
        user = self.request.user
        if user.role == 'tenant':
            return
        user_id = attrs.get('user_id')
        if user_id is None:
            return
        assert_user_in_tenant(user_id, user.tenant_id, 'Person', exclude_tenant_role=True)
