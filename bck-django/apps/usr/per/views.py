from django.contrib.auth.hashers import make_password
from django.db import transaction
from django.utils import timezone
from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response

from apps.usr.per.filters import PersonFilter
from apps.usr.per.models import Person
from apps.usr.per.serializers import PersonSerializer
from apps.usr.usr.models import User
from apps.utl.views import CrudMixin, CrudModelViewSet


@extend_schema_view(
    list=extend_schema(operation_id="person_list", tags=["person"]),
    retrieve=extend_schema(operation_id="person_detail", tags=["person"]),
    create=extend_schema(operation_id="person_create", tags=["person"]),
    update=extend_schema(operation_id="person_update", tags=["person"]),
    destroy=extend_schema(operation_id="person_delete", tags=["person"]),
    restore=extend_schema(operation_id="person_restore", tags=["person"]),
)
class PersonViewSet(CrudMixin, CrudModelViewSet):
    queryset = Person.objects.select_related("user")
    serializer_class = PersonSerializer
    filterset_class = PersonFilter
    entity_name = "Person"
    policies = {
        "list": "read",
        "retrieve": "read",
        "create": "adminOnly",
        "update": "adminOnly",
        "destroy": "adminOnly",
        "restore": "adminOnly",
    }
    order_fields = (
        "id",
        "user_id",
        "first_name",
        "last_name",
        "phone",
        "is_active",
        "created_at",
        "updated_at",
        "deleted_at",
    )
    string_fields = ("first_name", "last_name", "phone")
    id_fields = ("user_id",)
    tenant_field = "user__tenant_id"
    select_related_fields = ("user",)

    def scope_queryset(self, qs):
        qs = super().scope_queryset(qs)
        if self.request.user.role != "tenant":
            qs = qs.exclude(user__role="tenant")
        return qs

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        attrs = dict(serializer.validated_data)
        user_data = dict(attrs.pop("user", {}))
        password = attrs.pop("password")

        caller = request.user
        role = user_data.get("role", "member")
        if role == "tenant" and caller.role != "tenant":
            raise PermissionDenied("Only tenant role can assign the tenant role")

        if caller.role == "tenant":
            tenant_id = user_data.get("tenant_id")
            if not tenant_id:
                raise ValidationError({"tenant_id": "tenant_id is required"})
        else:
            tenant_id = caller.tenant_id

        with transaction.atomic():
            user = User.objects.create(
                tenant_id=tenant_id,
                email=user_data["email"].strip(),
                password=make_password(password),
                role=role,
            )
            person = Person.objects.create(
                user=user,
                first_name=attrs["first_name"].strip(),
                last_name=attrs["last_name"].strip(),
                phone=attrs.get("phone"),
            )
        return Response(self.get_serializer(person).data, status=status.HTTP_201_CREATED)

    def update(self, request, id: str):
        instance = self._one(id, is_active=True)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        attrs = dict(serializer.validated_data)
        user_data = dict(attrs.pop("user", {}))
        password = attrs.pop("password", None)

        if user_data.get("role") == "tenant" and request.user.role != "tenant":
            raise PermissionDenied("Only tenant role can assign the tenant role")

        with transaction.atomic():
            user = instance.user
            user_dirty = False
            if "email" in user_data:
                user.email = user_data["email"].strip()
                user_dirty = True
            if "role" in user_data:
                user.role = user_data["role"]
                user_dirty = True
            if password is not None:
                user.password = make_password(password)
                user_dirty = True
            if user_dirty:
                user.save()

            person_dirty = False
            if "first_name" in attrs:
                instance.first_name = attrs["first_name"].strip()
                person_dirty = True
            if "last_name" in attrs:
                instance.last_name = attrs["last_name"].strip()
                person_dirty = True
            if "phone" in attrs:
                instance.phone = attrs["phone"]
                person_dirty = True
            if person_dirty:
                instance.save()

        return Response(self.get_serializer(instance).data)

    def destroy(self, request, id: str):
        pk = self._parse_id(id)
        now = timezone.now()
        with transaction.atomic():
            obj = (
                self.scope_queryset(self.get_queryset()).filter(id=pk, is_active=True, deleted_at__isnull=True).first()
            )
            if obj is None:
                raise NotFound(f"{self.entity_name} #{id} not found")
            Person.objects.filter(id=pk).update(is_active=False, deleted_at=now, updated_at=now)
            User.objects.filter(id=obj.user_id).update(is_active=False, deleted_at=now, updated_at=now)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["patch"], url_path="restore")
    def restore(self, request, id: str):
        pk = self._parse_id(id)
        now = timezone.now()
        with transaction.atomic():
            obj = (
                self.scope_queryset(self.get_queryset())
                .filter(id=pk, is_active=False, deleted_at__isnull=False)
                .first()
            )
            if obj is None:
                raise NotFound(f"{self.entity_name} #{id} not found")
            Person.objects.filter(id=pk).update(is_active=True, deleted_at=None, updated_at=now)
            User.objects.filter(id=obj.user_id).update(is_active=True, deleted_at=None, updated_at=now)
            obj.refresh_from_db()
        return Response(self.get_serializer(obj).data)
