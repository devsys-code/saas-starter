from rest_framework.exceptions import ValidationError

from apps.usr.usr.models import User


def assert_user_in_tenant(user_id, tenant_id, entity: str, *, exclude_tenant_role: bool = False) -> None:
    """Validate that `user_id` belongs to `tenant_id` and is not soft-deleted."""
    qs = User.objects.filter(id=user_id, tenant_id=tenant_id, deleted_at__isnull=True)
    if exclude_tenant_role:
        qs = qs.exclude(role="tenant")
    if not qs.exists():
        raise ValidationError(f"Invalid relation reference for {entity}")
