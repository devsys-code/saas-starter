from rest_framework import serializers

from apps.usr.usr.models import User
from apps.usr.usr.services import is_user_connected
from apps.utl.choices import UserRole
from apps.utl.serializers import PASSWORD_MAX, StrictModelSerializer


class UserSerializer(StrictModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=8, max_length=PASSWORD_MAX)
    role = serializers.ChoiceField(choices=UserRole.choices, required=False, default=UserRole.MEMBER)
    email = serializers.EmailField(max_length=150)
    tenant_id = serializers.UUIDField(required=False)
    is_connected = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "tenant_id",
            "email",
            "password",
            "role",
            "is_connected",
            "is_active",
            "created_at",
            "updated_at",
            "deleted_at",
        ]
        read_only_fields = ["id", "is_connected", "created_at", "updated_at", "deleted_at"]

    def get_is_connected(self, obj: User) -> bool:
        annotated = getattr(obj, "is_connected", None)
        if annotated is not None:
            return bool(annotated)
        return is_user_connected(obj.id)

    def validate(self, attrs):
        if self.instance is None and "password" not in attrs:
            raise serializers.ValidationError({"password": "This field is required."})
        return attrs
