from rest_framework import serializers

from apps.utl.serializers import PASSWORD_MAX, StrictSerializer


class LoginSerializer(StrictSerializer):
    email = serializers.EmailField(max_length=150)
    password = serializers.CharField(max_length=PASSWORD_MAX)
    tenant_id = serializers.UUIDField(required=False)


class RefreshSerializer(StrictSerializer):
    refresh_token = serializers.CharField()


class TokenResponseSerializer(serializers.Serializer):
    accessToken = serializers.CharField()
    refreshToken = serializers.CharField()
    expiresIn = serializers.IntegerField()
