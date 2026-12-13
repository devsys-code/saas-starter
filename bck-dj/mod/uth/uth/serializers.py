from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
  email = serializers.CharField(min_length=3, max_length=150)
  password = serializers.CharField(min_length=1, max_length=255)
  tenant_slug = serializers.CharField(min_length=1, max_length=80, required=False, allow_blank=True)


class LogoutResponseSerializer(serializers.Serializer):
  ok = serializers.BooleanField()
  message = serializers.CharField()
