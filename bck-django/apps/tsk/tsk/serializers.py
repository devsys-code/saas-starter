from rest_framework import serializers

from apps.tsk.tsk.models import Task
from apps.utl.choices import TrafficStatus
from apps.utl.serializers import DateAsDateTimeField, StrictModelSerializer


class TaskSerializer(StrictModelSerializer):
    due_date = DateAsDateTimeField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=TrafficStatus.choices, required=False, default=TrafficStatus.YELLOW)
    tenant_id = serializers.UUIDField(required=False)
    user_id = serializers.UUIDField(required=False, allow_null=True)
    description = serializers.CharField(required=False, allow_null=True, allow_blank=False, max_length=2000)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=0, required=False, default=0)

    class Meta:
        model = Task
        fields = [
            "id",
            "tenant_id",
            "user_id",
            "title",
            "description",
            "price",
            "status",
            "due_date",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at", "deleted_at"]
        extra_kwargs = {"title": {"max_length": 150}}
