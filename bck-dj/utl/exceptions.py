from django.core.exceptions import RequestDataTooBig
from django.db import IntegrityError, OperationalError
from django.http import JsonResponse
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler

try:
  from psycopg_pool import PoolTimeout
except ImportError:
  PoolTimeout = ()


def custom_exception_handler(exc, context):
  if isinstance(exc, (OperationalError, PoolTimeout)):
    return Response(
      {'detail': 'Database service temporarily unavailable.'},
      status=status.HTTP_503_SERVICE_UNAVAILABLE,
      headers={'Retry-After': '5'},
    )

  if isinstance(exc, RequestDataTooBig):
    return Response(
      {'detail': 'Request body too large.'},
      status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
    )

  if isinstance(exc, IntegrityError):
    msg = str(exc)
    if 'uq_usr_user_tenant_email' in msg or ('tenant_id' in msg and 'email' in msg):
      return Response(
        {'email': ['Ya existe un usuario con este email en este tenant.']},
        status=status.HTTP_400_BAD_REQUEST,
      )
    if 'usr_person' in msg and 'user_id' in msg:
      return Response(
        {'user_id': ['Este usuario ya tiene una persona asociada.']},
        status=status.HTTP_400_BAD_REQUEST,
      )
    if 'tnt_tenant' in msg and 'slug' in msg:
      return Response(
        {'slug': ['Ya existe un tenant con este slug.']},
        status=status.HTTP_400_BAD_REQUEST,
      )
    return Response(
      {'detail': 'Conflict with existing data.'},
      status=status.HTTP_409_CONFLICT,
    )

  response = exception_handler(exc, context)
  if response is not None:
    return response

  return Response(
    {'detail': 'Internal server error.'},
    status=status.HTTP_500_INTERNAL_SERVER_ERROR,
  )


def json_404_handler(request, exception=None):
  return JsonResponse({'detail': 'Not found.'}, status=404)


def json_500_handler(request):
  return JsonResponse({'detail': 'Internal server error.'}, status=500)
