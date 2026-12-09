from drf_spectacular.utils import extend_schema, extend_schema_view

from apps.tsk.tsk.filters import TaskFilter
from apps.tsk.tsk.models import Task
from apps.tsk.tsk.serializers import TaskSerializer
from apps.utl.refs import assert_user_in_tenant
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="task_list", tags=["task"]),
    retrieve=extend_schema(operation_id="task_detail", tags=["task"]),
    create=extend_schema(operation_id="task_create", tags=["task"]),
    update=extend_schema(operation_id="task_update", tags=["task"]),
    destroy=extend_schema(operation_id="task_delete", tags=["task"]),
    restore=extend_schema(operation_id="task_restore", tags=["task"]),
)
class TaskViewSet(CrudMixin, CrudModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    filterset_class = TaskFilter
    entity_name = "Task"
    policies = {
        "list": "read",
        "retrieve": "read",
        "create": "write",
        "update": "write",
        "destroy": "adminOnly",
        "restore": "adminOnly",
    }
    order_fields = (
        "id",
        "tenant_id",
        "user_id",
        "title",
        "price",
        "status",
        "due_date",
        "is_active",
        "created_at",
        "updated_at",
        "deleted_at",
    )
    string_fields = ("title", "description")
    id_fields = ("tenant_id", "user_id")
    exact_fields = ("status",)
    date_fields = ("due_date",)
    tenant_field = "tenant_id"
    tenant_on_write = True

    def validate_write(self, attrs, *, is_create, instance=None):
        if "user_id" not in attrs and "tenant_id" not in attrs:
            return
        tenant_id = attrs.get("tenant_id")
        user_id = attrs.get("user_id") if "user_id" in attrs else None
        if not is_create and instance is not None:
            if tenant_id is None:
                tenant_id = instance.tenant_id
            if "user_id" not in attrs:
                user_id = instance.user_id
        if user_id and tenant_id:
            assert_user_in_tenant(user_id, tenant_id, "Task")
