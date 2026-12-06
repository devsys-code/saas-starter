from django.contrib.auth.hashers import make_password
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework.exceptions import PermissionDenied

from apps.usr.usr.filters import UserFilter
from apps.usr.usr.models import User
from apps.usr.usr.serializers import UserSerializer
from apps.utl.serializers import PASSWORD_MAX
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id='user_list', tags=['user']),
    retrieve=extend_schema(operation_id='user_detail', tags=['user']),
    create=extend_schema(operation_id='user_create', tags=['user']),
    update=extend_schema(operation_id='user_update', tags=['user']),
    destroy=extend_schema(operation_id='user_delete', tags=['user']),
    restore=extend_schema(operation_id='user_restore', tags=['user']),
)
class UserViewSet(CrudMixin, CrudModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    filterset_class = UserFilter
    entity_name = 'User'
    policies = {
        'list': 'read',
        'retrieve': 'read',
        'create': 'adminOnly',
        'update': 'adminOnly',
        'destroy': 'adminOnly',
        'restore': 'adminOnly',
    }
    order_fields = ('id', 'tenant_id', 'email', 'role', 'is_active', 'created_at', 'updated_at', 'deleted_at')
    string_fields = ('email',)
    id_fields = ('tenant_id',)
    exact_fields = ('role',)
    tenant_field = 'tenant_id'
    tenant_on_write = True
    hide_tenant_users = True

    def validate_write(self, attrs, *, is_create, instance=None):
        if attrs.get('role') == 'tenant' and self.request.user.role != 'tenant':
            raise PermissionDenied('Only tenant role can assign the tenant role')
        if 'password' in attrs:
            raw = attrs['password']
            if not isinstance(raw, str) or len(raw) > PASSWORD_MAX:
                from rest_framework.exceptions import ValidationError

                raise ValidationError({'password': 'Password must be at most 128 characters.'})
            attrs['password'] = make_password(raw)
