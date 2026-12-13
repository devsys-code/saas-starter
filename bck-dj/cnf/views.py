from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


class WelcomeSerializer(serializers.Serializer):
  message = serializers.CharField()


@extend_schema(
  summary="Mensaje de bienvenida",
  responses={200: WelcomeSerializer},
)
@api_view(["GET"])
@permission_classes([AllowAny])
def welcome_view(request):
  return Response({"message": "¡Bienvenido a la API de Django REST Framework!"})
