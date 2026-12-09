from django.db.models import Exists, OuterRef
from django.utils import timezone

from apps.uth.uth.models import RefreshTokenFamilyRevoked, RefreshTokenRecord


def with_connected_annotation(qs, user_id_ref: str = "id"):
    """Annotate queryset with boolean `is_connected` based on active, non-revoked refresh tokens."""
    now = timezone.now()
    revoked = RefreshTokenFamilyRevoked.objects.filter(family_id=OuterRef("family_id"))
    active_tokens = RefreshTokenRecord.objects.filter(
        user_id=OuterRef(user_id_ref),
        used_at__isnull=True,
        expires_at__gt=now,
    ).exclude(Exists(revoked))
    return qs.annotate(is_connected=Exists(active_tokens))


def is_user_connected(user_id) -> bool:
    """Return True when `user_id` currently holds at least one active, non-revoked refresh token."""
    if not user_id:
        return False
    now = timezone.now()
    revoked = RefreshTokenFamilyRevoked.objects.values_list("family_id", flat=True)
    return (
        RefreshTokenRecord.objects.filter(
            user_id=user_id,
            used_at__isnull=True,
            expires_at__gt=now,
        )
        .exclude(family_id__in=revoked)
        .exists()
    )
