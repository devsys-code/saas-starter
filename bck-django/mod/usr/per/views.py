from rest_framework import status
from rest_framework.response import Response

from mod.usr.per.filters import PersonFilter
from mod.usr.per.models import Person
from mod.usr.per.serializers import PersonSerializer
from mod.usr.per.services import (
    create_person_with_user,
    delete_person_with_user,
    restore_person_with_user,
    update_person_with_user,
)
from mod.usr.usr.services import with_connected_annotation
from utl.views import (
    BaseCreateView,
    BaseDeleteView,
    BaseDetailView,
    BaseListView,
    BaseRestoreView,
    BaseUpdateView,
)


class _PersonConfig:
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

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        person = create_person_with_user(request.user, serializer.validated_data)
        return Response(self.get_serializer(person).data, status=status.HTTP_201_CREATED)

    def partial_update(self, request, *args, **kwargs):
        instance = self._one(kwargs["id"], is_active=True)
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        person = update_person_with_user(request.user, instance, serializer.validated_data)
        return Response(self.get_serializer(person).data)

    def destroy(self, request, *args, **kwargs):
        raw_id = kwargs["id"]
        pk = self._parse_id(raw_id)
        delete_person_with_user(self.scope_queryset(self.get_queryset()), raw_id, pk)
        return Response(status=status.HTTP_204_NO_CONTENT)

    def restore(self, request, *args, **kwargs):
        raw_id = kwargs["id"]
        pk = self._parse_id(raw_id)
        obj = restore_person_with_user(
            self.scope_queryset(self.get_queryset()),
            self.get_queryset(),
            raw_id,
            pk,
        )
        return Response(self.get_serializer(obj).data)


class PersonListView(_PersonConfig, BaseListView):
    pass


class PersonDetailView(_PersonConfig, BaseDetailView):
    pass


class PersonCreateView(_PersonConfig, BaseCreateView):
    pass


class PersonUpdateView(_PersonConfig, BaseUpdateView):
    pass


class PersonDeleteView(_PersonConfig, BaseDeleteView):
    pass


class PersonRestoreView(_PersonConfig, BaseRestoreView):
    pass
