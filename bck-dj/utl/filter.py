from datetime import datetime, time
import re
import uuid

from django.db.models import CharField, Lookup, Q, QuerySet, TextField
from django.http import QueryDict
from django.utils import timezone
from django.utils.dateparse import parse_date, parse_datetime
from rest_framework.exceptions import ValidationError

DATE_ONLY_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')


def _escape_like(value: str) -> str:
  return value.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')


class _BaseILikeLookup(Lookup):
  pattern_prefix = ''
  pattern_suffix = ''

  def as_sql(self, compiler, connection):
    lhs, lhs_params = self.process_lhs(compiler, connection)
    rhs, rhs_params = self.process_rhs(compiler, connection)
    params = [*lhs_params]
    if rhs_params:
      escaped = _escape_like(str(rhs_params[0]))
      params.append(f'{self.pattern_prefix}{escaped}{self.pattern_suffix}')
    op = 'ILIKE' if connection.vendor == 'postgresql' else 'LIKE'
    return f"{lhs} {op} {rhs} ESCAPE '\\'", params


@CharField.register_lookup
@TextField.register_lookup
class ILikeContains(_BaseILikeLookup):
  lookup_name = 'ilike_contains'
  pattern_prefix = '%'
  pattern_suffix = '%'


@CharField.register_lookup
@TextField.register_lookup
class ILikeStartsWith(_BaseILikeLookup):
  lookup_name = 'ilike_startswith'
  pattern_suffix = '%'


@CharField.register_lookup
@TextField.register_lookup
class ILikeEndsWith(_BaseILikeLookup):
  lookup_name = 'ilike_endswith'
  pattern_prefix = '%'


@CharField.register_lookup
@TextField.register_lookup
class ILikeExact(_BaseILikeLookup):
  lookup_name = 'ilike_exact'


def _clean(value: str, field: str = 'query') -> str:
  if '\x00' in value:
    raise ValidationError({field: 'El valor contiene caracteres NUL no permitidos.'})
  return value


def _parse_bool(value: str) -> bool | None:
  normalized = value.strip().lower()
  if normalized in {'true', '1', 'yes'}:
    return True
  if normalized in {'false', '0', 'no'}:
    return False
  return None


def _parse_uuid(value: str) -> uuid.UUID | None:
  try:
    return uuid.UUID(value.strip())
  except ValueError:
    return None


def _apply_date_filter(queryset: QuerySet, field: str, raw: str, op: str = 'exact') -> QuerySet:
  raw = _clean(raw, field).strip()
  tz = timezone.get_current_timezone()

  if DATE_ONLY_RE.match(raw):
    try:
      d = parse_date(raw)
    except (ValueError, TypeError) as exc:
      raise ValidationError({field: 'Fecha inválida.'}) from exc
    if d is None:
      raise ValidationError({field: 'Fecha inválida.'})
    start = timezone.make_aware(datetime.combine(d, time.min), tz)
    end = timezone.make_aware(datetime.combine(d, time.max), tz)
    if op == 'exact':
      return queryset.filter(**{f'{field}__range': (start, end)})
    if op in {'gte', 'from'}:
      return queryset.filter(**{f'{field}__gte': start})
    if op in {'lte', 'to'}:
      return queryset.filter(**{f'{field}__lte': end})
    if op == 'gt':
      return queryset.filter(**{f'{field}__gt': end})
    if op == 'lt':
      return queryset.filter(**{f'{field}__lt': start})
    return queryset

  if 'T' in raw or ' ' in raw or ':' in raw:
    try:
      dt = parse_datetime(raw)
    except (ValueError, TypeError) as exc:
      raise ValidationError({field: 'Fecha inválida.'}) from exc
    if dt is None:
      raise ValidationError({field: 'Fecha inválida.'})
    if timezone.is_naive(dt):
      dt = timezone.make_aware(dt, tz)
    if op == 'exact':
      return queryset.filter(**{field: dt})
    op_map = {'from': 'gte', 'to': 'lte'}
    mapped_op = op_map.get(op, op)
    return queryset.filter(**{f'{field}__{mapped_op}': dt})

  raise ValidationError({field: 'Formato de fecha inválido.'})


class BaseGenericFilter:
  string_fields: tuple[str, ...] = ()
  exact_fields: tuple[str, ...] = ()
  choice_fields: dict[str, tuple[str, ...] | set[str]] = {}
  bool_fields: tuple[str, ...] = ()
  number_fields: tuple[str, ...] = ()
  date_fields: tuple[str, ...] = ()
  uuid_fields: tuple[str, ...] = ('id',)
  search_text_fields: tuple[str, ...] = ()
  search_exact_fields: tuple[str, ...] = ()
  search_uuid_fields: tuple[str, ...] = ('id',)
  ordering_fields: tuple[str, ...] = ()
  default_ordering: str = '-created_at'

  @classmethod
  def allowed_query_params(cls) -> set[str]:
    allowed = {'page', 'size', 'ordering', 'search'}
    allowed.update(cls.uuid_fields)
    allowed.update(cls.bool_fields)
    allowed.update(cls.exact_fields)
    for field in cls.string_fields:
      allowed.update({field, f'{field}__exact', f'{field}__startswith', f'{field}__endswith', f'{field}__contains'})
    for field in cls.number_fields:
      allowed.update({field, f'{field}__range', f'{field}__gte', f'{field}__lte', f'{field}__gt', f'{field}__lt'})
    for field in cls.date_fields:
      allowed.update({
        field,
        f'{field}__date',
        f'{field}__range',
        f'{field}__gte',
        f'{field}__lte',
        f'{field}__gt',
        f'{field}__lt',
        f'{field}__from',
        f'{field}__to',
      })
    return allowed

  @classmethod
  def validate_query_params(cls, params: QueryDict) -> None:
    for key, values in params.lists():
      if len(values) > 1:
        raise ValidationError({key: 'No se permiten parámetros repetidos.'})
    allowed = cls.allowed_query_params()
    unknown = sorted(set(params.keys()) - allowed)
    if unknown:
      raise ValidationError({key: 'Parámetro de consulta no permitido.' for key in unknown})

  @classmethod
  def filter_queryset(cls, queryset: QuerySet, params: QueryDict) -> QuerySet:
    cls.validate_query_params(params)
    for field in cls.uuid_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        items = [item.strip() for item in raw.split(',') if item.strip()]
        uuids: list[uuid.UUID] = []
        for item in items:
          parsed_uuid = _parse_uuid(item)
          if parsed_uuid is None:
            raise ValidationError({field: 'UUID inválido.'})
          uuids.append(parsed_uuid)
        if not uuids:
          raise ValidationError({field: 'UUID inválido.'})
        queryset = queryset.filter(**{f'{field}__in': uuids})

    for field in cls.bool_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        parsed = _parse_bool(raw)
        if parsed is None:
          raise ValidationError({field: 'Valor booleano inválido.'})
        queryset = queryset.filter(**{field: parsed})

    for field in cls.exact_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        values = [v.strip() for v in raw.split(',') if v.strip()]
        if not values:
          raise ValidationError({field: 'Valor inválido.'})
        if field in cls.choice_fields:
          allowed_choices = set(cls.choice_fields[field])
          invalid = [v for v in values if v not in allowed_choices]
          if invalid:
            raise ValidationError({
              field: f'Valor inválido. Opciones permitidas: {", ".join(sorted(allowed_choices))}.',
            })
        if len(values) == 1:
          queryset = queryset.filter(**{field: values[0]})
        elif values:
          queryset = queryset.filter(**{f'{field}__in': values})

    for field in cls.string_fields:
      if (val := params.get(f'{field}__exact')) is not None and val != '':
        queryset = queryset.filter(**{f'{field}__ilike_exact': _clean(val, f'{field}__exact').strip()})
      if (val := params.get(f'{field}__startswith')) is not None and val != '':
        queryset = queryset.filter(**{f'{field}__ilike_startswith': _clean(val, f'{field}__startswith').strip()})
      if (val := params.get(f'{field}__endswith')) is not None and val != '':
        queryset = queryset.filter(**{f'{field}__ilike_endswith': _clean(val, f'{field}__endswith').strip()})
      if (val := params.get(f'{field}__contains') or params.get(field)) is not None and val != '':
        queryset = queryset.filter(**{f'{field}__ilike_contains': _clean(val, field).strip()})

    for field in cls.number_fields:
      if (val := params.get(field)) is not None and val != '':
        queryset = queryset.filter(**{field: _clean(val, field).strip()})
      if (val := params.get(f'{field}__range')) is not None and val != '':
        val = _clean(val, f'{field}__range')
        parts = [p.strip() for p in val.split(',') if p.strip()]
        if len(parts) == 2:
          queryset = queryset.filter(**{f'{field}__range': (parts[0], parts[1])})
      for op in ('gte', 'lte', 'gt', 'lt'):
        if (val := params.get(f'{field}__{op}')) is not None and val != '':
          queryset = queryset.filter(**{f'{field}__{op}': _clean(val, f'{field}__{op}').strip()})

    for field in cls.date_fields:
      if (val := params.get(field) or params.get(f'{field}__date')) is not None and val != '':
        queryset = _apply_date_filter(queryset, field, val, 'exact')
      if (val := params.get(f'{field}__range')) is not None and val != '':
        val = _clean(val, f'{field}__range')
        parts = [p.strip() for p in val.split(',') if p.strip()]
        if len(parts) != 2:
          raise ValidationError({f'{field}__range': 'Rango de fechas inválido.'})
        queryset = _apply_date_filter(queryset, field, parts[0], 'gte')
        queryset = _apply_date_filter(queryset, field, parts[1], 'lte')
      for op in ('gte', 'lte', 'gt', 'lt', 'from', 'to'):
        if (val := params.get(f'{field}__{op}')) is not None and val != '':
          queryset = _apply_date_filter(queryset, field, val, op)

    raw_search = params.get('search')
    if raw_search is not None:
      search = _clean(raw_search, 'search').strip()
      if search:
        q = Q()
        for field in cls.search_text_fields:
          q |= Q(**{f'{field}__ilike_contains': search})
        for field in cls.search_exact_fields:
          if field in cls.choice_fields:
            allowed_lower = {c.lower(): c for c in cls.choice_fields[field]}
            if (matched := allowed_lower.get(search.lower())) is not None:
              q |= Q(**{field: matched})
          else:
            q |= Q(**{f'{field}__ilike_exact': search})
        if search_uuid := _parse_uuid(search):
          for field in cls.search_uuid_fields:
            q |= Q(**{field: search_uuid})
        if q:
          queryset = queryset.filter(q)

    return cls.apply_ordering(queryset, params.get('ordering'))

  @classmethod
  def apply_ordering(cls, queryset: QuerySet, ordering_param: str | None) -> QuerySet:
    allowed = set(cls.ordering_fields)
    order_by: list[str] = []
    if ordering_param:
      ordering_param = _clean(ordering_param, 'ordering')
      for raw in ordering_param.split(','):
        field = raw.strip()
        if not field:
          continue
        clean = field[1:] if field.startswith('-') else field
        if clean not in allowed:
          raise ValidationError({'ordering': f"Campo de ordenamiento inválido: '{clean}'."})
        order_by.append(field)
    if not order_by and cls.default_ordering:
      order_by = [cls.default_ordering]
    return queryset.order_by(*order_by) if order_by else queryset
