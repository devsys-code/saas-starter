import re
from datetime import UTC, datetime

from rest_framework import serializers

_DATE_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')
PASSWORD_MAX = 128


class StrictSerializer(serializers.Serializer):
    def to_internal_value(self, data):
        if not isinstance(data, dict):
            raise serializers.ValidationError('Invalid JSON body.')
        readonly = {name for name, field in self.fields.items() if field.read_only}
        unknown = (set(data.keys()) - set(self.fields.keys())) | (set(data.keys()) & readonly)
        if unknown:
            raise serializers.ValidationError({key: 'Unknown field.' for key in sorted(unknown)})
        return super().to_internal_value(data)


class StrictModelSerializer(StrictSerializer, serializers.ModelSerializer):
    def to_representation(self, instance):
        data = serializers.ModelSerializer.to_representation(self, instance)
        for name in list(data):
            raw = getattr(instance, name, None)
            if isinstance(raw, datetime):
                if raw.tzinfo is None:
                    raw = raw.replace(tzinfo=UTC)
                raw = raw.astimezone(UTC)
                millis = raw.microsecond // 1000
                data[name] = raw.strftime('%Y-%m-%dT%H:%M:%S.') + f'{millis:03d}Z'
        return data


class DateAsDateTimeField(serializers.DateTimeField):
    """Acepta YYYY-MM-DD (contrato Nest) y lo guarda como medianoche UTC."""

    def to_internal_value(self, value):
        if value is None:
            return None
        if isinstance(value, str):
            if not _DATE_RE.fullmatch(value):
                raise serializers.ValidationError('Must be a valid date (YYYY-MM-DD).')
            value = f'{value}T00:00:00Z'
        return super().to_internal_value(value)


def apply_active_flags(attrs: dict) -> dict:
    if attrs.get('is_active') is False:
        attrs['deleted_at'] = datetime.now(UTC)
    elif attrs.get('is_active') is True:
        attrs['deleted_at'] = None
    return attrs
