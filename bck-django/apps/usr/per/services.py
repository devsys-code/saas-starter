from django.contrib.auth.hashers import make_password
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from apps.usr.per.models import Person
from apps.usr.usr.models import User


def create_person_with_user(caller, validated_data: dict) -> Person:
    """Atomically create a User and its linked Person, enforcing tenant and role rules."""
    attrs = dict(validated_data)
    user_data = dict(attrs.pop("user", {}))
    password = attrs.pop("password")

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
        return Person.objects.create(
            user=user,
            first_name=attrs["first_name"].strip(),
            last_name=attrs["last_name"].strip(),
            phone=attrs.get("phone"),
        )


def update_person_with_user(caller, instance: Person, validated_data: dict) -> Person:
    """Atomically update a Person and its linked User fields within one transaction."""
    attrs = dict(validated_data)
    user_data = dict(attrs.pop("user", {}))
    password = attrs.pop("password", None)

    if user_data.get("role") == "tenant" and caller.role != "tenant":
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

    return instance


def delete_person_with_user(scoped_qs, raw_id: str, pk) -> None:
    """Soft-delete a Person and its linked User atomically."""
    now = timezone.now()
    with transaction.atomic():
        obj = scoped_qs.filter(id=pk, is_active=True, deleted_at__isnull=True).first()
        if obj is None:
            raise NotFound(f"Person #{raw_id} not found")
        Person.objects.filter(id=pk).update(is_active=False, deleted_at=now, updated_at=now)
        User.objects.filter(id=obj.user_id).update(is_active=False, deleted_at=now, updated_at=now)


def restore_person_with_user(scoped_qs, base_qs, raw_id: str, pk) -> Person:
    """Restore a soft-deleted Person and its linked User atomically."""
    now = timezone.now()
    with transaction.atomic():
        obj = scoped_qs.filter(id=pk, is_active=False, deleted_at__isnull=False).first()
        if obj is None:
            raise NotFound(f"Person #{raw_id} not found")
        Person.objects.filter(id=pk).update(is_active=True, deleted_at=None, updated_at=now)
        User.objects.filter(id=obj.user_id).update(is_active=True, deleted_at=None, updated_at=now)
        return base_qs.get(id=pk)
