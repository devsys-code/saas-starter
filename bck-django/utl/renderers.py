import json
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from rest_framework.renderers import JSONRenderer


def format_datetime(value: datetime) -> str:
    if value.tzinfo is None:
        from django.utils import timezone

        value = timezone.make_aware(value, timezone.utc)
    value = value.astimezone(tz=UTC())
    millis = value.microsecond // 1000
    return value.strftime("%Y-%m-%dT%H:%M:%S.") + f"{millis:03d}Z"


def UTC():
    from datetime import UTC as DT_UTC

    return DT_UTC


def normalize(value):
    if isinstance(value, datetime):
        return format_datetime(value)
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, Decimal):
        return f"{value.quantize(Decimal('0.01'))}"
    if isinstance(value, UUID):
        return str(value)
    if isinstance(value, dict):
        return {key: normalize(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [normalize(item) for item in value]
    return value


class ApiJSONRenderer(JSONRenderer):
    def render(self, data, accepted_media_type=None, renderer_context=None):
        if data is None:
            return b""
        return json.dumps(normalize(data), ensure_ascii=False).encode("utf-8")
