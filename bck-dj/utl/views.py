import math
import re
import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import serializers, status
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.fields import empty
from rest_framework.generics import CreateAPIView, ListAPIView, RetrieveAPIView, UpdateAPIView
from rest_framework.pagination import PageNumberPagination
from rest_framework.request import Request
from rest_framework.response import Response

from utl.filter import _clean, _parse_bool
from utl.tenant import (
  TenantScopeMixin,
  assert_assignable_role,
  has_deleted_at_filter,
  resolve_tenant_scope,
  validate_related_tenant_fields,
)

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


class BaseList(TenantScopeMixin, ListAPIView):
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
    qs = self.scope_queryset(self.queryset.all())
    if 'is_active' not in self.request.query_params:
      qs = qs.filter(is_active=not has_deleted_at_filter(self.request.query_params))
    if self.filter_class is not None:
      return self.filter_class.filter_queryset(qs, self.request.query_params)
    return qs


class BaseDetail(TenantScopeMixin, RetrieveAPIView):
  lookup_field = 'id'

  def get_queryset(self):
    qs = self.scope_queryset(super().get_queryset())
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


class BaseCreate(TenantScopeMixin, CreateAPIView):
  response_serializer_class = None
  inject_tenant = False
  inject_member_on_create = False
  non_tenant_forbidden_roles: tuple[str, ...] = ()
  validate_related_tenant_fields: tuple[str, ...] = ()

  def perform_create(self, serializer):
    ctx = getattr(self.request, 'tenant_context', None)
    extra = {}
    if ctx is not None:
      if self.non_tenant_forbidden_roles and 'role' in serializer.validated_data:
        assert_assignable_role(
          ctx,
          serializer.validated_data.get('role'),
          self.non_tenant_forbidden_roles,
        )
      if self.validate_related_tenant_fields:
        validate_related_tenant_fields(
          ctx,
          serializer.validated_data,
          self.validate_related_tenant_fields,
        )
      if self.inject_tenant and (ctx.role != 'tenant' or 'tenant' not in serializer.validated_data):
        extra['tenant_id'] = resolve_tenant_scope(ctx) or ctx.tenant_id
      if ctx.role == 'member' and self.inject_member_on_create and self.member_field:
        extra[self.member_field] = ctx.user_id
    return serializer.save(**extra)

  def create(self, request: Request, *args, **kwargs) -> Response:
    serializer = self.get_serializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    instance = self.perform_create(serializer)
    out_cls = self.response_serializer_class or self.get_serializer_class()
    data = out_cls(instance).data
    extra_response = getattr(instance, '_extra_response', None)
    if isinstance(extra_response, dict):
      data = {**data, **extra_response}
    return Response(data, status=status.HTTP_201_CREATED)


class BaseUpdate(TenantScopeMixin, UpdateAPIView):
  lookup_field = 'id'
  response_serializer_class = None
  non_tenant_forbidden_roles: tuple[str, ...] = ()
  validate_related_tenant_fields: tuple[str, ...] = ()

  def get_queryset(self):
    return self.scope_queryset(super().get_queryset().filter(is_active=True))

  def perform_update(self, serializer, instance):
    ctx = getattr(self.request, 'tenant_context', None)
    if ctx is not None:
      if 'role' in serializer.validated_data:
        assert_assignable_role(
          ctx,
          serializer.validated_data.get('role'),
          self.non_tenant_forbidden_roles,
          target_user_id=str(instance.id),
          current_role=getattr(instance, 'role', None),
        )
      if self.validate_related_tenant_fields:
        validate_related_tenant_fields(
          ctx,
          serializer.validated_data,
          self.validate_related_tenant_fields,
          instance=instance,
        )
    if type(serializer).update is not serializers.ModelSerializer.update:
      return serializer.update(instance, serializer.validated_data)
    update_fields = list(serializer.validated_data.keys())
    for attr, value in serializer.validated_data.items():
      setattr(instance, attr, value)
    if update_fields:
      if hasattr(instance, 'updated_at'):
        update_fields.append('updated_at')
      instance.save(update_fields=update_fields)
    return instance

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
      self.perform_update(serializer, instance)

    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)


class BaseDelete(TenantScopeMixin, UpdateAPIView):
  lookup_field = 'id'
  http_method_names = ['patch', 'options', 'head']
  response_serializer_class = None

  def get_queryset(self):
    return self.scope_queryset(super().get_queryset().filter(is_active=True))

  def perform_delete(self, instance):
    serializer_cls = self.get_serializer_class()
    hook = getattr(serializer_cls, 'delete_instance', None)
    if callable(hook):
      return hook(instance, request=self.request)
    instance.soft_delete()
    return instance

  def update(self, request: Request, *args, **kwargs) -> Response:
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])
    with transaction.atomic():
      instance = get_object_or_404(
        self.get_queryset().select_for_update(),
        **{self.lookup_field: lookup_id},
      )
      self.perform_delete(instance)
    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)


class BaseRestore(TenantScopeMixin, UpdateAPIView):
  lookup_field = 'id'
  http_method_names = ['patch', 'options', 'head']
  response_serializer_class = None

  def get_queryset(self):
    return self.scope_queryset(super().get_queryset().filter(is_active=False))

  def perform_restore(self, instance):
    serializer_cls = self.get_serializer_class()
    hook = getattr(serializer_cls, 'restore_instance', None)
    if callable(hook):
      return hook(instance, request=self.request)
    instance.restore()
    return instance

  def update(self, request: Request, *args, **kwargs) -> Response:
    lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
    lookup_id = _parse_lookup_uuid(self.kwargs[lookup_url_kwarg])
    with transaction.atomic():
      instance = get_object_or_404(
        self.get_queryset().select_for_update(),
        **{self.lookup_field: lookup_id},
      )
      self.perform_restore(instance)
    out_cls = self.response_serializer_class or self.get_serializer_class()
    return Response(out_cls(instance).data, status=status.HTTP_200_OK)
