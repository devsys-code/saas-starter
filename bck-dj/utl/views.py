import math
import re
import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.fields import empty
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView, UpdateAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.request import Request
from rest_framework.response import Response

from utl.filter import _clean, _parse_bool

MAX_PAGE_SIZE = 1000
MAX_PAGE = 1_000_000
INT_RE = re.compile(r'^-?\d+$')


def _parse_lookup_uuid(raw_value: str) -> uuid.UUID:
  try:
    return uuid.UUID(str(raw_value).strip())
  except ValueError as exc:
    raise NotFound('Not found.') from exc


class GenericPagination(PageNumberPagination):
  page_size = 10
  page_size_query_param = 'size'
  max_page_size = MAX_PAGE_SIZE

  def paginate_queryset(self, queryset, request, view=None):
    self.request = request
    self._export_all = False
    self._page_meta = {}

    raw_size = request.query_params.get(self.page_size_query_param)
    if raw_size is not None and raw_size != '':
      stripped_size = raw_size.strip()
      if not INT_RE.match(stripped_size):
        raise ValidationError({'size': 'Tamaño de página inválido.'})
      size = int(stripped_size)
      if size < 0:
        raise ValidationError({'size': 'El tamaño de página debe ser mayor o igual a 0.'})
      if size == 0:
        self._export_all = True
        count = queryset.count()
        self._page_meta = {
          'count': count,
          'page': 1,
          'size': 0,
          'next': None,
          'previous': None,
          'first': 1,
          'last': 1,
        }
        return list(queryset)
      if size > self.max_page_size:
        raise ValidationError({'size': f'El tamaño de página no puede ser mayor que {self.max_page_size}.'})
    else:
      size = self.page_size

    raw_page = request.query_params.get(self.page_query_param)
    if raw_page is not None and raw_page != '':
      stripped_page = raw_page.strip()
      if not INT_RE.match(stripped_page):
        raise ValidationError({'page': 'Número de página inválido.'})
      page = int(stripped_page)
      if page < 1:
        raise ValidationError({'page': 'El número de página debe ser mayor o igual a 1.'})
      if page > MAX_PAGE:
        raise ValidationError({'page': f'El número de página no puede ser mayor que {MAX_PAGE}.'})
    else:
      page = 1

    count = queryset.count()
    total_pages = math.ceil(count / size) if count > 0 else 0
    if total_pages == 0 or page > total_pages:
      self._page_meta = {
        'count': count,
        'page': page,
        'size': size,
        'next': None,
        'previous': total_pages if total_pages > 0 and page > total_pages else None,
        'first': 1 if total_pages > 0 else None,
        'last': total_pages if total_pages > 0 else None,
      }
      return []

    offset = (page - 1) * size
    self._page_meta = {
      'count': count,
      'page': page,
      'size': size,
      'next': page + 1 if page < total_pages else None,
      'previous': page - 1 if page > 1 else None,
      'first': 1,
      'last': total_pages,
    }
    return list(queryset[offset : offset + size])

  def get_paginated_response(self, data):
    return Response({
      **self._page_meta,
      'results': data,
    })


class BaseListView(ListAPIView):
  filter_class = None
  pagination_class = GenericPagination

  @extend_schema(
    parameters=[
      OpenApiParameter(
        name='size',
        type=int,
        description='Tamaño de página (1-1000; 0 = todos los registros).',
      ),
    ],
  )
  def get(self, request: Request, *args, **kwargs) -> Response:
    return super().get(request, *args, **kwargs)

  def get_queryset(self):
    if getattr(self, 'swagger_fake_view', False):
      return self.queryset.model.objects.none()
    qs = self.queryset.all()
    if 'is_active' not in self.request.query_params:
      has_deleted_at_filter = any(
        (key == 'deleted_at' or key.startswith('deleted_at__')) and bool(val.strip())
        for key, val in self.request.query_params.items()
      )
      qs = qs.filter(is_active=not has_deleted_at_filter)
    if self.filter_class is not None:
      return self.filter_class.filter_queryset(qs, self.request.query_params)
    return qs


class BaseDetailView(RetrieveAPIView):
  lookup_field = 'id'

  def get_queryset(self):
    qs = super().get_queryset()
    if getattr(self, 'swagger_fake_view', False) or not hasattr(self, 'request'):
      return qs.filter(is_active=True)

    params = self.request.query_params
    for key, values in params.lists():
      if len(values) > 1:
        raise ValidationError({key: 'No se permiten parámetros repetidos.'})

    unknown = sorted(set(params.keys()) - {'is_active'})
    if unknown:
      raise ValidationError({key: 'Parámetro de consulta no permitido.' for key in unknown})

    is_active = True
    raw_is_active = params.get('is_active')
    if raw_is_active is not None and raw_is_active != '':
      parsed = _parse_bool(_clean(raw_is_active, 'is_active'))
      if parsed is None:
        raise ValidationError({'is_active': 'Valor booleano inválido.'})
      is_active = parsed

    return qs.filter(is_active=is_active)

  def get_object(self):
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])
    return get_object_or_404(self.get_queryset(), **{self.lookup_field: lookup_id})


class BaseCreateView(CreateAPIView):
  response_serializer_class = None

  def create(self, request: Request, *args, **kwargs) -> Response:
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    instance = serializer.save()
    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_201_CREATED)


class BaseUpdateView(UpdateAPIView):
  lookup_field = 'id'
  response_serializer_class = None

  def get_queryset(self):
    return super().get_queryset().filter(is_active=True)

  def update(self, request: Request, *args, **kwargs) -> Response:
    partial = kwargs.pop('partial', False)
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])

    with transaction.atomic():
      instance = get_object_or_404(
        self.get_queryset().select_for_update(),
        **{self.lookup_field: lookup_id},
      )
      serializer = self.get_serializer(instance, data=request.data, partial=partial)
      serializer.is_valid(raise_exception=True)
      if not partial:
        for field_name, field in serializer.fields.items():
          if field.read_only or field_name in serializer.validated_data:
            continue
          if field.default is not empty:
            default_val = field.default() if callable(field.default) else field.default
            serializer.validated_data[field_name] = default_val
          elif hasattr(instance, '_meta'):
            model_field = instance._meta.get_field(field_name)
            if model_field.has_default():
              default_val = model_field.default() if callable(model_field.default) else model_field.default
              serializer.validated_data[field_name] = default_val
            elif field.allow_null:
              serializer.validated_data[field_name] = None
          elif field.allow_null:
            serializer.validated_data[field_name] = None
      update_fields = list(serializer.validated_data.keys())
      for attr, value in serializer.validated_data.items():
        setattr(instance, attr, value)
      if update_fields:
        if hasattr(instance, 'updated_at'):
          update_fields.append('updated_at')
        instance.save(update_fields=update_fields)

    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)


class BaseDeleteView(UpdateAPIView):
  lookup_field = 'id'
  http_method_names = ['patch', 'options', 'head']
  response_serializer_class = None

  def get_queryset(self):
    return super().get_queryset().filter(is_active=True)

  def update(self, request: Request, *args, **kwargs) -> Response:
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])
    with transaction.atomic():
      instance = get_object_or_404(
        self.get_queryset().select_for_update(),
        **{self.lookup_field: lookup_id},
      )
      instance.soft_delete()
    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)


class BaseRestoreView(UpdateAPIView):
  lookup_field = 'id'
  http_method_names = ['patch', 'options', 'head']
  response_serializer_class = None

  def get_queryset(self):
    return super().get_queryset().filter(is_active=False)

  def update(self, request: Request, *args, **kwargs) -> Response:
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])
    with transaction.atomic():
      instance = get_object_or_404(
        self.get_queryset().select_for_update(),
        **{self.lookup_field: lookup_id},
      )
      instance.restore()
    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)
