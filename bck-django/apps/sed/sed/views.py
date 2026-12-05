import os

from rest_framework.exceptions import NotFound
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.sed.sed.service import reset, seed
from apps.utl.policies import TenantOnlyPermission


class SeedEnabledMixin:
    def initial(self, request, *args, **kwargs):
        if os.environ.get('ENABLE_SEED') != 'true':
            raise NotFound()
        super().initial(request, *args, **kwargs)


class SeedView(SeedEnabledMixin, APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        return Response(seed())


class ResetView(SeedEnabledMixin, APIView):
    permission_classes = [TenantOnlyPermission]

    def post(self, request):
        return Response(reset())
