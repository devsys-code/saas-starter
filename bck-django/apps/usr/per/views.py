from drf_spectacular.utils import extend_schema, extend_schema_view
from rest_framework import status
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.usr.per.filters import PersonFilter
from apps.usr.per.models import Person
from apps.usr.per.serializers import PersonSerializer
from apps.usr.per.services import (
    create_person_with_user,
    delete_person_with_user,
    restore_person_with_user,
    update_person_with_user,
)
from apps.usr.usr.services import with_connected_annotation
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

    def get_queryset(self):
        return with_connected_annotation(super().get_queryset(), "user_id")

    def scope_queryset(self, qs):
        qs = super().scope_queryset(qs)
        if self.request.user.role != "tenant":
            qs = qs.exclude(user__role="tenant")
        return qs

    def create(self, request):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        person = create_person_with_user(request.user, serializer.validated_data)
        return Response(self.get_serializer(person).data, status=status.HTTP_201_CREATED)

    def update(self, request, id: str):
        instance = self._one(id, is_active=True)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        person = update_person_with_user(request.user, instance, serializer.validated_data)
        return Response(self.get_serializer(person).data)

    def destroy(self, request, id: str):
        pk = self._parse_id(id)
        delete_person_with_user(self.scope_queryset(self.get_queryset()), id, pk)
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["patch"], url_path="restore")
    def restore(self, request, id: str):
        pk = self._parse_id(id)
        obj = restore_person_with_user(
            self.scope_queryset(self.get_queryset()),
            self.get_queryset(),
            id,
            pk,
        )
        return Response(self.get_serializer(obj).data)
