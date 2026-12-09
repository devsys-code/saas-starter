from drf_spectacular.utils import extend_schema
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.tnt.tnt.serializers import TenantSerializer
from apps.usr.usr.serializers import UserSerializer
from apps.uth.uth.serializers import LoginSerializer, RefreshSerializer, TokenResponseSerializer
from apps.uth.uth.throttles import LoginRateThrottle, RefreshRateThrottle
from apps.uth.uth.tokens import login, revoke, rotate


class LoginView(GenericAPIView):
    permission_classes = [AllowAny]
    throttle_classes = [LoginRateThrottle]
    serializer_class = LoginSerializer

    @extend_schema(request=LoginSerializer, responses={200: TokenResponseSerializer}, auth=[])
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(login(**serializer.validated_data))


class RefreshView(GenericAPIView):
    permission_classes = [AllowAny]
    throttle_classes = [RefreshRateThrottle]
    serializer_class = RefreshSerializer

    @extend_schema(request=RefreshSerializer, responses={200: TokenResponseSerializer}, auth=[])
    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(rotate(serializer.validated_data["refresh_token"]))


class LogoutView(GenericAPIView):
    permission_classes = [AllowAny]
    serializer_class = RefreshSerializer

    @extend_schema(request=RefreshSerializer, responses={204: None}, auth=[])
    def post(self, request):
        serializer = RefreshSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        revoke(serializer.validated_data["refresh_token"])
        return Response(status=204)


class MeView(GenericAPIView):
    serializer_class = UserSerializer

    @extend_schema(responses={200: UserSerializer})
    def get(self, request):
        return Response(UserSerializer(request.user).data)


class MyTenantView(GenericAPIView):
    serializer_class = TenantSerializer

    @extend_schema(responses={200: TenantSerializer})
    def get(self, request):
        return Response(TenantSerializer(request.user.tenant).data)
