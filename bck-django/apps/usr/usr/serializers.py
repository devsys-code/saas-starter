from rest_framework import serializers

from apps.usr.usr.models import User
from apps.utl.choices import UserRole
from apps.utl.serializers import PASSWORD_MAX, StrictModelSerializer


class UserSerializer(StrictModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=8, max_length=PASSWORD_MAX)
    role = serializers.ChoiceField(choices=UserRole.choices, required=False, default=UserRole.MEMBER)
    email = serializers.EmailField(max_length=150)
    tenant_id = serializers.UUIDField(required=False)

    class Meta:
        model = User
        fields = [
            'id',
            'tenant_id',
            'email',
            'password',
            'role',
            'is_active',
            'created_at',
            'updated_at',
            'deleted_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'deleted_at']

    def validate(self, attrs):
        if self.instance is None and 'password' not in attrs:
            raise serializers.ValidationError({'password': 'This field is required.'})
        return attrs
