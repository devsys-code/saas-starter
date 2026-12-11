from datetime import date, datetime, time, timezone
from enum import Enum
import re
from typing import Any, Mapping
import uuid

from fastapi import HTTPException, status
from sqlalchemy import Select, func, or_

DATE_ONLY_RE = re.compile(r'^\d{4}-\d{2}-\d{2}$')


def _clean(value: str, field: str = 'query') -> str:
  if '\x00' in value:
    raise HTTPException(
      status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
      detail=f'{field}: NUL characters are not allowed',
    )
  return value


def escape_like(value: str) -> str:
  return value.replace('\\', '\\\\').replace('%', '\\%').replace('_', '\\_')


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


def _apply_date_filter(stmt: Select, col: Any, raw: str, op: str = 'exact', field: str = 'date') -> Select:
  raw = _clean(raw, field).strip()
  try:
    if DATE_ONLY_RE.match(raw):
      d = date.fromisoformat(raw)
      start = datetime.combine(d, time.min, tzinfo=timezone.utc)
      end = datetime.combine(d, time.max, tzinfo=timezone.utc)
      if op == 'exact':
        return stmt.where(col.between(start, end))
      if op in {'gte', 'from'}:
        return stmt.where(col >= start)
      if op in {'lte', 'to'}:
        return stmt.where(col <= end)
      if op == 'gt':
        return stmt.where(col > end)
      if op == 'lt':
        return stmt.where(col < start)
      return stmt

    if 'T' in raw or ' ' in raw or ':' in raw:
      dt = datetime.fromisoformat(raw.replace('Z', '+00:00'))
      if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
      if op == 'exact':
        return stmt.where(col == dt)
      if op in {'gte', 'from'}:
        return stmt.where(col >= dt)
      if op in {'lte', 'to'}:
        return stmt.where(col <= dt)
      if op == 'gt':
        return stmt.where(col > dt)
      if op == 'lt':
        return stmt.where(col < dt)
      return stmt
  except ValueError as exc:
    raise HTTPException(
      status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
      detail=f'{field}: invalid date',
    ) from exc

  raise HTTPException(
    status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
    detail=f'{field}: invalid date format',
  )


class BaseGenericFilter:
  model: Any = None
  string_fields: tuple[str, ...] = ()
  exact_fields: tuple[str, ...] = ()
  enum_fields: Mapping[str, type[Enum]] = {}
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
    allowed: set[str] = set()
    allowed.update(cls.uuid_fields)
    allowed.update(cls.bool_fields)
    allowed.update(cls.exact_fields)
    allowed.update(cls.enum_fields.keys())
    for field in cls.string_fields:
      allowed.update((field, f'{field}__exact', f'{field}__startswith', f'{field}__endswith', f'{field}__contains'))
    for field in cls.number_fields:
      allowed.update((field, f'{field}__range', f'{field}__gte', f'{field}__lte', f'{field}__gt', f'{field}__lt'))
    for field in cls.date_fields:
      allowed.update((
        field,
        f'{field}__date',
        f'{field}__range',
        f'{field}__gte',
        f'{field}__lte',
        f'{field}__gt',
        f'{field}__lt',
        f'{field}__from',
        f'{field}__to',
      ))
    if cls.search_text_fields or cls.search_exact_fields or cls.search_uuid_fields:
      allowed.add('search')
    if cls.ordering_fields:
      allowed.add('ordering')
    return allowed

  @classmethod
  def validate_params(cls, params: Mapping[str, str], extra_allowed: set[str] | None = None) -> None:
    if hasattr(params, 'multi_items'):
      seen: set[str] = set()
      for key, _ in params.multi_items():
        if key in seen:
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f'{key}: repeated query parameter is not allowed',
          )
        seen.add(key)

    allowed = cls.allowed_query_params()
    if extra_allowed:
      allowed |= extra_allowed
    for key in params.keys():
      if key not in allowed:
        raise HTTPException(
          status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
          detail=f'{key}: unknown query parameter',
        )

  @classmethod
  def has_date_filter(cls, params: Mapping[str, str], field: str) -> bool:
    suffixes = ('', '__date', '__range', '__gte', '__lte', '__gt', '__lt', '__from', '__to')
    return any((val := params.get(f'{field}{suffix}')) is not None and val != '' for suffix in suffixes)

  @classmethod
  def filter_stmt(cls, stmt: Select, params: Mapping[str, str]) -> Select:
    for field in cls.uuid_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        items = [item.strip() for item in raw.split(',') if item.strip()]
        uuids: list[uuid.UUID] = []
        for item in items:
          parsed_uuid = _parse_uuid(item)
          if parsed_uuid is None:
            raise HTTPException(
              status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
              detail=f'{field}: invalid UUID',
            )
          uuids.append(parsed_uuid)
        if not uuids:
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f'{field}: invalid UUID',
          )
        stmt = stmt.where(getattr(cls.model, field).in_(uuids))

    for field in cls.bool_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        parsed = _parse_bool(raw)
        if parsed is None:
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f'{field}: invalid boolean',
          )
        stmt = stmt.where(getattr(cls.model, field) == parsed)

    for field in cls.exact_fields:
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        values = [v.strip() for v in raw.split(',') if v.strip()]
        col = getattr(cls.model, field)
        if len(values) == 1:
          stmt = stmt.where(col == values[0])
        elif values:
          stmt = stmt.where(col.in_(values))

    for field, enum_cls in cls.enum_fields.items():
      raw = params.get(field)
      if raw is not None and raw != '':
        raw = _clean(raw, field)
        values = [v.strip() for v in raw.split(',') if v.strip()]
        valid_values = {str(e.value) for e in enum_cls}
        if not values or any(v not in valid_values for v in values):
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f'{field}: invalid value, expected one of {sorted(valid_values)}',
          )
        col = getattr(cls.model, field)
        if len(values) == 1:
          stmt = stmt.where(col == values[0])
        else:
          stmt = stmt.where(col.in_(values))

    for field in cls.string_fields:
      col = getattr(cls.model, field)
      if (val := params.get(f'{field}__exact')) is not None and val != '':
        clean_val = _clean(val, f'{field}__exact').strip()
        stmt = stmt.where(func.lower(col) == clean_val.lower())
      if (val := params.get(f'{field}__startswith')) is not None and val != '':
        clean_val = escape_like(_clean(val, f'{field}__startswith').strip())
        stmt = stmt.where(col.ilike(f'{clean_val}%', escape='\\'))
      if (val := params.get(f'{field}__endswith')) is not None and val != '':
        clean_val = escape_like(_clean(val, f'{field}__endswith').strip())
        stmt = stmt.where(col.ilike(f'%{clean_val}', escape='\\'))
      if (val := params.get(f'{field}__contains') or params.get(field)) is not None and val != '':
        clean_val = escape_like(_clean(val, field).strip())
        stmt = stmt.where(col.ilike(f'%{clean_val}%', escape='\\'))

    for field in cls.number_fields:
      col = getattr(cls.model, field)
      if (val := params.get(field)) is not None and val != '':
        stmt = stmt.where(col == _clean(val, field).strip())
      if (val := params.get(f'{field}__range')) is not None and val != '':
        val = _clean(val, f'{field}__range')
        parts = [p.strip() for p in val.split(',') if p.strip()]
        if len(parts) == 2:
          stmt = stmt.where(col.between(parts[0], parts[1]))
      for op in ('gte', 'lte', 'gt', 'lt'):
        if (val := params.get(f'{field}__{op}')) is not None and val != '':
          clean_val = _clean(val, f'{field}__{op}').strip()
          if op == 'gte':
            stmt = stmt.where(col >= clean_val)
          elif op == 'lte':
            stmt = stmt.where(col <= clean_val)
          elif op == 'gt':
            stmt = stmt.where(col > clean_val)
          elif op == 'lt':
            stmt = stmt.where(col < clean_val)

    for field in cls.date_fields:
      col = getattr(cls.model, field)
      if (val := params.get(field) or params.get(f'{field}__date')) is not None and val != '':
        stmt = _apply_date_filter(stmt, col, val, 'exact', field)
      if (val := params.get(f'{field}__range')) is not None and val != '':
        val = _clean(val, f'{field}__range')
        parts = [p.strip() for p in val.split(',') if p.strip()]
        if len(parts) != 2:
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f'{field}__range: invalid date range',
          )
        stmt = _apply_date_filter(stmt, col, parts[0], 'gte', field)
        stmt = _apply_date_filter(stmt, col, parts[1], 'lte', field)
      for op in ('gte', 'lte', 'gt', 'lt', 'from', 'to'):
        if (val := params.get(f'{field}__{op}')) is not None and val != '':
          stmt = _apply_date_filter(stmt, col, val, op, field)

    raw_search = params.get('search')
    if raw_search is not None:
      search = _clean(raw_search, 'search').strip()
      if search:
        escaped_search = escape_like(search)
        clauses = [
          getattr(cls.model, f).ilike(f'%{escaped_search}%', escape='\\')
          for f in cls.search_text_fields
        ]
        clauses.extend(getattr(cls.model, f) == search for f in cls.search_exact_fields)
        if search_uuid := _parse_uuid(search):
          clauses.extend(getattr(cls.model, f) == search_uuid for f in cls.search_uuid_fields)
        if clauses:
          stmt = stmt.where(or_(*clauses))

    return cls.apply_ordering(stmt, params.get('ordering'))

  @classmethod
  def apply_ordering(cls, stmt: Select, ordering_param: str | None) -> Select:
    allowed = set(cls.ordering_fields)
    order_cols = []
    if ordering_param:
      ordering_param = _clean(ordering_param, 'ordering')
      for raw in ordering_param.split(','):
        field = raw.strip()
        if not field:
          continue
        desc = field.startswith('-')
        clean = field[1:] if desc else field
        if clean not in allowed:
          raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"ordering: invalid field '{clean}'",
          )
        col = getattr(cls.model, clean)
        order_cols.append(col.desc() if desc else col.asc())
    if not order_cols and cls.default_ordering:
      desc = cls.default_ordering.startswith('-')
      clean = cls.default_ordering[1:] if desc else cls.default_ordering
      if clean in allowed:
        col = getattr(cls.model, clean)
        order_cols.append(col.desc() if desc else col.asc())
    return stmt.order_by(*order_cols) if order_cols else stmt
