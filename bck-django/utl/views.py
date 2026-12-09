import uuid

from django.db import IntegrityError, transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema
from psycopg.errors import ForeignKeyViolation
from rest_framework import serializers, status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import (
    CreateAPIView,
    DestroyAPIView,
    GenericAPIView,
    ListAPIView,
    RetrieveAPIView,
    UpdateAPIView,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from utl.exceptions import Conflict
from utl.filters import (
    allowed_query_params,
    parse_bool,
    parse_page_size,
    parse_query_uuid,
    reject_unknown,
)
from utl.pagination import paginate
from utl.policies import AppPermission
from utl.serializers import apply_active_flags

_ORDER_DIRS = {"asc", "desc"}


class HealthSerializer(serializers.Serializer):
    status = serializers.CharField()


class WelcomeSerializer(serializers.Serializer):
    message = serializers.CharField()
    timestamp = serializers.CharField()


class HealthView(GenericAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = HealthSerializer

    @extend_schema(responses={200: HealthSerializer}, auth=[])
    def get(self, request):
        return Response({"status": "ok"})


class WelcomeView(GenericAPIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    serializer_class = WelcomeSerializer

    @extend_schema(responses={200: WelcomeSerializer}, auth=[])
    def get(self, request):
        now = timezone.localtime()
        stamp = now.strftime("%d/%m/%Y, %H:%M:%S")
        return Response(
            {
                "message": f"Bienvenido! Fecha y hora actual: {stamp}",
                "timestamp": timezone.now().isoformat().replace("+00:00", "Z"),
            }
        )


class CrudMixin:
    """Debe ir PRIMERO en las bases del viewset para que `perform_create` no lo pise DRF."""

    policies: dict[str, str] = {}
    permission_classes = [AppPermission]
    entity_name = "Record"
    order_fields: tuple[str, ...] = ("id", "created_at")
    string_fields: tuple[str, ...] = ()
    id_fields: tuple[str, ...] = ()
    exact_fields: tuple[str, ...] = ()
    number_fields: tuple[str, ...] = ()
    date_fields: tuple[str, ...] = ()
    tenant_field: str | None = "tenant_id"
    tenant_on_write = False
    select_related_fields: tuple[str, ...] = ()
    filterset_class = None
    hide_tenant_users = False

    def get_permissions(self):
        if self.action not in self.policies:
            return [_Deny()]
        return [AppPermission()]

    def get_queryset(self):
        qs = self.queryset.all()
        if self.action == "list" and self.select_related_fields:
            qs = qs.select_related(*self.select_related_fields)
        return qs

    def scope_queryset(self, qs):
        user = self.request.user
        if getattr(user, "role", None) == "tenant" or not self.tenant_field:
            scoped = qs
        else:
            scoped = qs.filter(**{self.tenant_field: user.tenant_id})
        if self.hide_tenant_users and getattr(user, "role", None) != "tenant":
            scoped = scoped.exclude(role="tenant")
        return scoped

    def _reject(self, *, detail: bool) -> None:
        reject_unknown(self.request.query_params, allowed_query_params(self, detail=detail))

    def _parse_id(self, raw: str) -> uuid.UUID:
        return parse_query_uuid(raw)

    def _active_kwargs(self, is_active: bool) -> dict:
        if is_active:
            return {"is_active": True, "deleted_at__isnull": True}
        return {"is_active": False, "deleted_at__isnull": False}

    def _filter_qs(self, qs):
        if self.filterset_class is None:
            return qs
        fs = self.filterset_class(self.request.query_params, queryset=qs)
        if not fs.form.is_valid():
            from rest_framework.exceptions import ValidationError

            raise ValidationError(fs.form.errors)
        return fs.qs

    def _order(self, qs):
        params = self.request.query_params
        order_by = params.get("order_by")
        order_dir = params.get("order_dir")
        if order_dir is not None and order_dir not in _ORDER_DIRS:
            from rest_framework.exceptions import ValidationError

            raise ValidationError({"order_dir": "Must be asc or desc."})
        if order_by is None and order_dir is None:
            return qs.order_by("-created_at", "-id")
        field = order_by or "created_at"
        if field not in self.order_fields:
            from rest_framework.exceptions import ValidationError

            allowed = ", ".join(self.order_fields)
            raise ValidationError({"order_by": f'Invalid order_by field "{field}". Allowed: {allowed}'})
        direction = order_dir or "desc"
        prefix = "" if direction == "asc" else "-"
        if field == "id":
            return qs.order_by(f"{prefix}id")
        return qs.order_by(f"{prefix}{field}", "-id")

    def _one(self, raw_id: str, *, is_active: bool | None):
        pk = self._parse_id(raw_id)
        qs = self.scope_queryset(self.get_queryset()).filter(id=pk)
        if is_active is not None:
            qs = qs.filter(**self._active_kwargs(is_active))
        obj = qs.first()
        if obj is None:
            from rest_framework.exceptions import NotFound

            raise NotFound(f"{self.entity_name} #{raw_id} not found")
        return obj

    def assign_tenant(self, attrs: dict, *, is_create: bool) -> dict:
        if not self.tenant_on_write:
            return attrs
        user = self.request.user
        if user.role == "tenant":
            if is_create and not attrs.get("tenant_id"):
                from rest_framework.exceptions import ValidationError

                raise ValidationError({"tenant_id": "tenant_id is required"})
            return attrs
        if is_create:
            attrs["tenant_id"] = user.tenant_id
        else:
            attrs.pop("tenant_id", None)
        return attrs

    def validate_write(self, attrs: dict, *, is_create: bool, instance=None) -> None:
        return None

    def after_write(self, instance, raw: dict) -> None:
        return None

    def _save(self, instance, attrs: dict, raw: dict):
        for key, value in attrs.items():
            setattr(instance, key, value)
        try:
            with transaction.atomic():
                instance.save()
                self.after_write(instance, raw)
        except IntegrityError as exc:
            if isinstance(exc.__cause__, ForeignKeyViolation):
                raise ValidationError(f"Invalid relation reference for {self.entity_name}") from exc
            raise Conflict(f"{self.entity_name} already exists") from exc
        return instance

    def list(self, request, *args, **kwargs):
        self._reject(detail=False)
        page, size = parse_page_size(request.query_params)
        is_active = parse_bool(request.query_params.get("is_active"), default=True)
        qs = self.get_queryset().filter(**self._active_kwargs(is_active))
        qs = self._filter_qs(qs)
        qs = self.scope_queryset(qs)
        qs = self._order(qs)
        payload = paginate(qs, page, size)
        payload["results"] = self.get_serializer(payload["results"], many=True).data
        return Response(payload)

    def retrieve(self, request, *args, **kwargs):
        self._reject(detail=True)
        is_active = parse_bool(request.query_params.get("is_active"), default=True)
        obj = self._one(kwargs["id"], is_active=is_active)
        return Response(self.get_serializer(obj).data)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attrs = apply_active_flags(dict(serializer.validated_data))
        attrs = self.assign_tenant(attrs, is_create=True)
        self.validate_write(attrs, is_create=True)
        instance = self.queryset.model()
        instance = self._save(instance, attrs, request.data if isinstance(request.data, dict) else {})
        return Response(self.get_serializer(instance).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        instance = self._one(kwargs["id"], is_active=True)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        attrs = apply_active_flags(dict(serializer.validated_data))
        attrs = self.assign_tenant(attrs, is_create=False)
        self.validate_write(attrs, is_create=False, instance=instance)
        instance = self._save(instance, attrs, request.data if isinstance(request.data, dict) else {})
        return Response(self.get_serializer(instance).data)

    def destroy(self, request, *args, **kwargs):
        raw_id = kwargs["id"]
        pk = self._parse_id(raw_id)
        now = timezone.now()
        updated = (
            self.scope_queryset(self.get_queryset())
            .filter(id=pk, is_active=True, deleted_at__isnull=True)
            .update(is_active=False, deleted_at=now, updated_at=now)
        )
        if updated != 1:
            from rest_framework.exceptions import NotFound

            raise NotFound(f"{self.entity_name} #{raw_id} not found")
        return Response(status=status.HTTP_204_NO_CONTENT)

    def restore(self, request, *args, **kwargs):
        raw_id = kwargs["id"]
        pk = self._parse_id(raw_id)
        now = timezone.now()
        qs = self.scope_queryset(self.get_queryset()).filter(id=pk, is_active=False, deleted_at__isnull=False)
        updated = qs.update(is_active=True, deleted_at=None, updated_at=now)
        if updated != 1:
            from rest_framework.exceptions import NotFound

            raise NotFound(f"{self.entity_name} #{raw_id} not found")
        obj = self.get_queryset().get(id=pk)
        return Response(self.get_serializer(obj).data)


class _Deny(AppPermission):
    def has_permission(self, request, view) -> bool:
        return False


class BaseListView(CrudMixin, ListAPIView):
    """DRF ListAPIView wired to CrudMixin filtering, scoping, ordering, and pagination."""

    action = "list"


class BaseDetailView(CrudMixin, RetrieveAPIView):
    """DRF RetrieveAPIView wired to CrudMixin tenant scoping and soft-delete lookup."""

    action = "retrieve"
    lookup_url_kwarg = "id"


class BaseCreateView(CrudMixin, CreateAPIView):
    """DRF CreateAPIView wired to CrudMixin tenant assignment and validation hooks."""

    action = "create"


class BaseUpdateView(CrudMixin, UpdateAPIView):
    """DRF UpdateAPIView (PATCH-only) wired to CrudMixin scoping and validation hooks."""

    action = "update"
    lookup_url_kwarg = "id"
    http_method_names = ["patch", "head", "options"]


class BaseDeleteView(CrudMixin, DestroyAPIView):
    """DRF DestroyAPIView wired to CrudMixin soft-delete."""

    action = "destroy"
    lookup_url_kwarg = "id"


class BaseRestoreView(CrudMixin, UpdateAPIView):
    """DRF UpdateAPIView (PATCH-only) restoring soft-deleted records."""

    action = "restore"
    lookup_url_kwarg = "id"
    http_method_names = ["patch", "head", "options"]

    def partial_update(self, request, *args, **kwargs):
        return self.restore(request, *args, **kwargs)
