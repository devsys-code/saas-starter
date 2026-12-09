import os

from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.exceptions import NotFound
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.sed.sed.service import reset, seed
from apps.utl.policies import TenantOnlyPermission


class SeedResponseSerializer(serializers.Serializer):
    tenants = serializers.IntegerField()
    subscriptions = serializers.IntegerField()
    payments = serializers.IntegerField()
    users = serializers.IntegerField()
    people = serializers.IntegerField()
    tasks = serializers.IntegerField()


class ResetResponseSerializer(serializers.Serializer):
    message = serializers.CharField()


class SeedEnabledMixin(GenericAPIView):
    def initial(self, request, *args, **kwargs):
        if os.environ.get("ENABLE_SEED") != "true":
            raise NotFound()
        super().initial(request, *args, **kwargs)


class SeedView(SeedEnabledMixin):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = SeedResponseSerializer

    @extend_schema(request=None, responses={200: SeedResponseSerializer}, auth=[])
    def post(self, request):
        return Response(seed())


class ResetView(SeedEnabledMixin):
    permission_classes = [TenantOnlyPermission]
    serializer_class = ResetResponseSerializer

    @extend_schema(request=None, responses={200: ResetResponseSerializer})
    def post(self, request):
        return Response(reset())
