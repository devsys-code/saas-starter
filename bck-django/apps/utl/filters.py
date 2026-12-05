import uuid
from datetime import datetime, time

from django.db.models import Q
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime
from django_filters import CharFilter, ChoiceFilter, FilterSet, NumberFilter
from rest_framework.exceptions import ValidationError


def parse_bool(value: str | None, default: bool = True) -> bool:
    if value is None or value == '':
        return default
    lowered = value.lower()
    if lowered == 'true':
        return True
    if lowered == 'false':
        return False
    raise ValidationError({'is_active': 'Must be a boolean.'})


def parse_page_size(params) -> tuple[int, int]:
    raw_page = params.get('page', '1')
    raw_size = params.get('size', '10')
    try:
        page = int(raw_page)
        size = int(raw_size)
    except (TypeError, ValueError) as exc:
        raise ValidationError('page and size must be integers.') from exc
    if page < 1 or page > 1_000_000:
        raise ValidationError({'page': 'page must be between 1 and 1000000.'})
    if size < 0:
        raise ValidationError({'size': 'size must be >= 0.'})
    return page, size


def split_uuid_list(raw: str) -> list[uuid.UUID]:
    parts = [piece.strip() for piece in str(raw).split(',') if piece.strip()]
    if not parts:
        raise ValidationError('Expected a UUID.')
    parsed: list[uuid.UUID] = []
    for part in parts:
        try:
            parsed.append(uuid.UUID(part))
        except ValueError as exc:
            raise ValidationError(f'Invalid UUID "{part}".') from exc
    return parsed


def parse_query_uuid(value: str) -> uuid.UUID:
    try:
        return uuid.UUID(str(value))
    except ValueError as exc:
        raise ValidationError('Invalid UUID.') from exc


def _day_bounds(raw: str) -> tuple[datetime, datetime]:
    day = parse_date(str(raw)[:10])
    if day is None:
        raise ValidationError('Must be a valid date.')
    start = datetime.combine(day, time.min, tzinfo=timezone.utc)
    end = datetime.combine(day, time.max, tzinfo=timezone.utc)
    return start, end


def parse_dt(raw: str) -> datetime:
    parsed = parse_datetime(raw)
    if parsed is None:
        day = parse_date(raw)
        if day is None:
            raise ValidationError('Must be a valid date-time.')
        parsed = datetime.combine(day, time.min)
    if timezone.is_naive(parsed):
        parsed = timezone.make_aware(parsed, timezone.utc)
    return parsed


class BaseFilterSet(FilterSet):
    """Filtros compartidos. `search_fields` se declara en cada subclase."""

    search_fields: tuple[str, ...] = ()

    id = CharFilter(method='uuid_list')
    search = CharFilter(method='filter_search')
    created_at = CharFilter(method='filter_created_exact')
    created_at_from = CharFilter(method='filter_created_from')
    created_at_to = CharFilter(method='filter_created_to')

    def filter_search(self, queryset, name, value):
        term = (value or '').strip()
        if not term or not self.search_fields:
            return queryset
        query = Q()
        for field in self.search_fields:
            query |= Q(**{f'{field}__icontains': term})
        return queryset.filter(query)

    def filter_created_exact(self, queryset, name, value):
        start, end = _day_bounds(value)
        return queryset.filter(created_at__gte=start, created_at__lte=end)

    def filter_created_from(self, queryset, name, value):
        if self.data.get('created_at'):
            return queryset
        return queryset.filter(created_at__gte=parse_dt(value))

    def filter_created_to(self, queryset, name, value):
        if self.data.get('created_at'):
            return queryset
        return queryset.filter(created_at__lte=parse_dt(value))

    @staticmethod
    def uuid_list(queryset, name, value):
        return queryset.filter(**{f'{name}__in': split_uuid_list(value)})

    @staticmethod
    def exact_day(queryset, name, value):
        start, end = _day_bounds(value)
        return queryset.filter(**{f'{name}__gte': start, f'{name}__lte': end})

    def range_from(self, queryset, name, value):
        field = name[: -len('_from')]
        if self.data.get(field):
            return queryset
        return queryset.filter(**{f'{field}__gte': parse_dt(value)})

    def range_to(self, queryset, name, value):
        field = name[: -len('_to')]
        if self.data.get(field):
            return queryset
        return queryset.filter(**{f'{field}__lte': parse_dt(value)})


def reject_unknown(params, allowed: set[str]) -> None:
    unknown = sorted(set(params.keys()) - allowed)
    if unknown:
        raise ValidationError({key: 'Unknown query parameter.' for key in unknown})


def allowed_query_params(view, *, detail: bool) -> set[str]:
    if detail:
        return {'is_active'}
    names = {
        'page',
        'size',
        'search',
        'order_by',
        'order_dir',
        'is_active',
        'created_at',
        'created_at_from',
        'created_at_to',
        'id',
    }
    for field in getattr(view, 'string_fields', ()):
        names.update({f'{field}_contains', f'{field}_starts', f'{field}_ends'})
    names.update(getattr(view, 'id_fields', ()))
    names.update(getattr(view, 'exact_fields', ()))
    for field in getattr(view, 'number_fields', ()):
        names.update({f'{field}_min', f'{field}_max'})
    for field in getattr(view, 'date_fields', ()):
        names.update({field, f'{field}_from', f'{field}_to'})
    return names


def text_filters(field: str) -> dict:
    return {
        f'{field}_contains': CharFilter(field_name=field, lookup_expr='icontains'),
        f'{field}_starts': CharFilter(field_name=field, lookup_expr='istartswith'),
        f'{field}_ends': CharFilter(field_name=field, lookup_expr='iendswith'),
    }


def uuid_filter(field: str) -> dict:
    return {field: CharFilter(field_name=field, method='uuid_list')}


def date_filters(field: str) -> dict:
    return {
        field: CharFilter(field_name=field, method='exact_day'),
        f'{field}_from': CharFilter(method='range_from'),
        f'{field}_to': CharFilter(method='range_to'),
    }


def number_filters(field: str) -> dict:
    return {
        f'{field}_min': NumberFilter(field_name=field, lookup_expr='gte'),
        f'{field}_max': NumberFilter(field_name=field, lookup_expr='lte'),
    }


def choice_filter(field: str, choices) -> dict:
    return {field: ChoiceFilter(field_name=field, choices=choices)}
