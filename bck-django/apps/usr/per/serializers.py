from rest_framework import serializers

from apps.usr.per.models import Person
from apps.usr.usr.services import is_user_connected
from apps.utl.choices import UserRole
from apps.utl.serializers import PASSWORD_MAX, StrictModelSerializer


class PersonSerializer(StrictModelSerializer):
    email = serializers.EmailField(max_length=150, source="user.email")
    password = serializers.CharField(write_only=True, required=False, min_length=6, max_length=PASSWORD_MAX)
    role = serializers.ChoiceField(
        choices=UserRole.choices, required=False, default=UserRole.MEMBER, source="user.role"
    )
    tenant_id = serializers.UUIDField(required=False, source="user.tenant_id")
    is_connected = serializers.SerializerMethodField()

    class Meta:
        model = Person
        fields = [
            "id",
            "user_id",
            "tenant_id",
            "email",
            "password",
            "role",
            "is_connected",
            "first_name",
            "last_name",
            "phone",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "user_id", "is_connected", "created_at", "updated_at", "deleted_at"]
        extra_kwargs = {
            "first_name": {"max_length": 80},
            "last_name": {"max_length": 80},
            "phone": {"max_length": 30, "required": False, "allow_null": True},
        }

    def get_is_connected(self, obj: Person) -> bool:
        annotated = getattr(obj, "is_connected", None)
        if annotated is not None:
            return bool(annotated)
        return is_user_connected(obj.user_id)

    def validate(self, attrs):
        if self.instance is None and "password" not in attrs:
            raise serializers.ValidationError({"password": "This field is required."})
        return attrs
