import hashlib
import uuid
from datetime import UTC, datetime

from django.conf import settings
from django.contrib.auth.hashers import check_password, make_password
from django.db.models import Q
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.usr.usr.models import User
from apps.uth.uth.models import RefreshTokenFamilyRevoked, RefreshTokenRecord

_DUMMY_HASH: str | None = None


def _dummy_hash() -> str:
    global _DUMMY_HASH
    if _DUMMY_HASH is None:
        _DUMMY_HASH = make_password('dummy-password-not-used')
    return _DUMMY_HASH


def _digest(raw: str) -> str:
    return hashlib.sha256(raw.encode()).hexdigest()


def _expires_at(token: RefreshToken) -> datetime:
    return datetime.fromtimestamp(int(token['exp']), tz=UTC)


def _cleanup(now: datetime) -> None:
    RefreshTokenRecord.objects.filter(family_expires_at__lt=now).delete()
    RefreshTokenFamilyRevoked.objects.filter(family_expires_at__lt=now).delete()


def _revoke_family(family_id: str, family_expires_at: datetime) -> None:
    RefreshTokenFamilyRevoked.objects.get_or_create(
        family_id=family_id,
        defaults={'family_expires_at': family_expires_at},
    )


def _active_user(user: User) -> bool:
    if not user.is_active or user.deleted_at is not None:
        return False
    if user.role == 'tenant':
        return True
    tenant = user.tenant
    return bool(tenant.is_active and tenant.deleted_at is None)


def _response(access: str, refresh: str) -> dict:
    return {
        'accessToken': access,
        'refreshToken': refresh,
        'expiresIn': int(settings.SIMPLE_JWT['ACCESS_TOKEN_LIFETIME'].total_seconds()),
    }


def issue_tokens(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    raw = str(refresh)
    now = timezone.now()
    exp = _expires_at(refresh)
    RefreshTokenRecord.objects.create(
        id=_digest(raw),
        family_id=uuid.uuid4().hex,
        user=user,
        claims={'method': 'password'},
        created_at=now,
        expires_at=exp,
        family_expires_at=exp,
    )
    _cleanup(now)
    return _response(str(refresh.access_token), raw)


def login(email: str, password: str, tenant_id=None) -> dict:
    candidates_qs = User.objects.filter(email=email, is_active=True, deleted_at__isnull=True)
    if tenant_id is not None:
        candidates_qs = candidates_qs.filter(tenant_id=tenant_id)
    candidates_qs = candidates_qs.filter(
        Q(role='tenant') | Q(tenant__is_active=True, tenant__deleted_at__isnull=True)
    )
    candidates = list(candidates_qs.order_by('created_at')[:5])
    matched = None
    if not candidates:
        check_password(password, _dummy_hash())
    else:
        for candidate in candidates:
            if check_password(password, candidate.password):
                matched = candidate
                break
    if matched is None:
        raise AuthenticationFailed('Invalid email or password')
    return issue_tokens(matched)


def rotate(raw: str) -> dict:
    try:
        RefreshToken(raw)
    except TokenError as exc:
        raise AuthenticationFailed('Invalid token') from exc
    row = RefreshTokenRecord.objects.select_related('user', 'user__tenant').filter(id=_digest(raw)).first()
    if row is None or RefreshTokenFamilyRevoked.objects.filter(family_id=row.family_id).exists():
        raise AuthenticationFailed('Invalid token')
    now = timezone.now()
    if row.expires_at <= now:
        raise AuthenticationFailed('Invalid token')
    updated = RefreshTokenRecord.objects.filter(id=row.id, used_at__isnull=True).update(used_at=now)
    if updated != 1:
        _revoke_family(row.family_id, row.family_expires_at)
        raise AuthenticationFailed('Invalid token')
    if not _active_user(row.user):
        raise AuthenticationFailed('Invalid token')
    refresh = RefreshToken.for_user(row.user)
    new_raw = str(refresh)
    RefreshTokenRecord.objects.create(
        id=_digest(new_raw),
        family_id=row.family_id,
        user=row.user,
        claims=row.claims,
        created_at=now,
        expires_at=_expires_at(refresh),
        family_expires_at=row.family_expires_at,
    )
    _cleanup(now)
    return _response(str(refresh.access_token), new_raw)


def revoke(raw: str) -> None:
    try:
        RefreshToken(raw)
    except TokenError as exc:
        raise AuthenticationFailed('Invalid token') from exc
    row = RefreshTokenRecord.objects.filter(id=_digest(raw)).first()
    if row is None:
        raise AuthenticationFailed('Invalid token')
    _revoke_family(row.family_id, row.family_expires_at)
