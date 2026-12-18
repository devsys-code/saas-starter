from datetime import datetime, timezone
import math
import re
from typing import Any, Callable, Generic, TypeVar
import uuid

from fastapi import HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from utl.tenant import enforce_active_access, get_tenant_context, resolve_tenant_scope

T = TypeVar('T')
MAX_PAGE_SIZE = 1000
MAX_PAGE = 1_000_000
INT_RE = re.compile(r'^-?\d+$')


class PaginatedResponse(BaseModel, Generic[T]):
  count: int
  page: int
  size: int
  next: int | None
  previous: int | None
  first: int | None
  last: int | None
  results: list[T]


def _parse_page_params(query_params: Any) -> tuple[int, int]:
  raw_size = query_params.get('size')
  if raw_size is not None and raw_size != '':
    stripped_size = str(raw_size).strip()
    if not INT_RE.match(stripped_size):
      raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='size: must be an integer')
    size = int(stripped_size)
    if size < 0 or size > MAX_PAGE_SIZE:
      raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=f'size: must be between 0 and {MAX_PAGE_SIZE}',
      )
  else:
    size = 10

  raw_page = query_params.get('page')
  if raw_page is not None and raw_page != '':
    stripped_page = str(raw_page).strip()
    if not INT_RE.match(stripped_page):
      raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='page: must be an integer')
    page = int(stripped_page)
    if page < 1 or page > MAX_PAGE:
      raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=f'page: must be between 1 and {MAX_PAGE}',
      )
  else:
    page = 1

  return page, size


class BaseService:
  def __init__(
    self,
    model: type[Any],
    filter_class: Any = None,
    *,
    tenant_field: str | None = None,
    member_field: str | None = None,
    inject_tenant: bool = False,
    inject_member_on_create: bool = False,
    tenant_via_rel: tuple[Any, str] | None = None,
    related_tenant_fields: dict[str, type[Any]] | None = None,
  ):
    self.model = model
    self.filter_class = filter_class
    self.tenant_field = tenant_field
    self.member_field = member_field
    self.inject_tenant = inject_tenant
    self.inject_member_on_create = inject_member_on_create
    self.tenant_via_rel = tenant_via_rel
    self.related_tenant_fields = related_tenant_fields or {}

  def _apply_scope(self, stmt: Any) -> Any:
    ctx = get_tenant_context()
    if ctx is None:
      return stmt
    if self.tenant_field:
      tenant_id = resolve_tenant_scope(ctx)
      if tenant_id is not None:
        stmt = stmt.where(getattr(self.model, self.tenant_field) == tenant_id)
    elif self.tenant_via_rel is not None:
      tenant_id = resolve_tenant_scope(ctx)
      if tenant_id is not None:
        rel_model, rel_fk = self.tenant_via_rel
        subq = select(rel_model.id).where(rel_model.tenant_id == tenant_id)
        stmt = stmt.where(getattr(self.model, rel_fk).in_(subq))
    if self.member_field and ctx.role == 'member':
      stmt = stmt.where(getattr(self.model, self.member_field) == ctx.user_id)
    return stmt

  def _validate_related_tenant_fields(self, db: Session, data: dict[str, Any], target_tenant_id: uuid.UUID | None = None) -> None:
    if not self.related_tenant_fields:
      return
    tenant_id = target_tenant_id if target_tenant_id is not None else resolve_tenant_scope(get_tenant_context())
    for field_name, rel_model in self.related_tenant_fields.items():
      if field_name not in data or data[field_name] is None:
        continue
      stmt = select(rel_model).where(rel_model.id == data[field_name], rel_model.is_active == True)  # noqa: E712
      if tenant_id is not None and hasattr(rel_model, 'tenant_id'):
        stmt = stmt.where(rel_model.tenant_id == tenant_id)
      if db.scalar(stmt) is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f'{field_name}: not found or inactive')

  def list(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    enforce_active_access(get_tenant_context(), query_params.get('is_active'), query_params)
    active_filter = filter_class or self.filter_class
    if active_filter is not None:
      active_filter.validate_params(query_params, extra_allowed={'page', 'size'})
    page, size = _parse_page_params(query_params)
    stmt = self._apply_scope(select(self.model))
    raw_is_active = query_params.get('is_active')
    if raw_is_active is None or raw_is_active == '':
      if active_filter is not None and active_filter.has_date_filter(query_params, 'deleted_at'):
        stmt = stmt.where(self.model.is_active == False)  # noqa: E712
      else:
        stmt = stmt.where(self.model.is_active == True)  # noqa: E712
    if active_filter is not None:
      stmt = active_filter.filter_stmt(stmt, query_params)

    count_stmt = select(func.count()).select_from(stmt.order_by(None).subquery())
    count = db.scalar(count_stmt) or 0

    if size == 0:
      results = list(db.scalars(stmt).all())
      return {
        'count': count,
        'page': 1,
        'size': 0,
        'next': None,
        'previous': None,
        'first': 1,
        'last': 1,
        'results': results,
      }

    total_pages = math.ceil(count / size) if count > 0 else 0
    offset = (page - 1) * size
    results = list(db.scalars(stmt.offset(offset).limit(size)).all()) if total_pages > 0 and page <= total_pages else []
    previous = min(page - 1, total_pages) if page > 1 and total_pages > 0 else None

    return {
      'count': count,
      'page': page,
      'size': size,
      'next': page + 1 if page < total_pages else None,
      'previous': previous,
      'first': 1 if total_pages > 0 else None,
      'last': total_pages if total_pages > 0 else None,
      'results': results,
    }

  def detail(
    self,
    db: Session,
    item_id: uuid.UUID,
    is_active: bool | None = None,
    pre_detail: Callable[[uuid.UUID], None] | None = None,
  ) -> Any:
    if pre_detail is not None:
      pre_detail(item_id)
    enforce_active_access(get_tenant_context(), is_active)
    stmt = self._apply_scope(select(self.model).where(self.model.id == item_id))
    if is_active is not None:
      stmt = stmt.where(self.model.is_active == is_active)
    instance = db.scalar(stmt)
    if instance is None:
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    return instance

  def create(
    self,
    db: Session,
    payload: BaseModel,
    extra_data: dict[str, Any] | None = None,
    create_fn: Callable[[Session, Any], Any] | None = None,
  ) -> Any:
    if create_fn is not None:
      return create_fn(db, payload)
    data = payload.model_dump()
    for key, value in data.items():
      if hasattr(value, 'value'):
        data[key] = value.value
    if extra_data:
      data.update(extra_data)
    ctx = get_tenant_context()
    if ctx is not None and self.inject_tenant:
      target_tenant = data.get('tenant_id') if ctx.role == 'tenant' and data.get('tenant_id') is not None else ctx.tenant_id
      data['tenant_id'] = target_tenant
    if ctx is not None and ctx.role == 'member' and self.inject_member_on_create and self.member_field:
      data[self.member_field] = ctx.user_id
    self._validate_related_tenant_fields(db, data, target_tenant_id=data.get('tenant_id'))
    instance = self.model(**data)
    db.add(instance)
    db.commit()
    db.refresh(instance)
    return instance

  def update(
    self,
    db: Session,
    item_id: uuid.UUID,
    payload: BaseModel,
    exclude_unset: bool = True,
    extra_data: dict[str, Any] | None = None,
    pre_update: Callable[[Session, uuid.UUID, Any], dict[str, Any] | None] | None = None,
    update_fn: Callable[[Session, uuid.UUID, Any], Any] | None = None,
  ) -> Any:
    if update_fn is not None:
      return update_fn(db, item_id, payload)
    if pre_update is not None:
      hook_extra = pre_update(db, item_id, payload)
      if hook_extra:
        extra_data = {**(extra_data or {}), **hook_extra}
    data = payload.model_dump(exclude_unset=exclude_unset)
    for key, value in data.items():
      if hasattr(value, 'value'):
        data[key] = value.value
    if extra_data:
      data.update(extra_data)
    if not data:
      return self.detail(db, item_id, is_active=True)

    self._validate_related_tenant_fields(db, data)
    data['updated_at'] = datetime.now(timezone.utc)
    stmt = self._apply_scope(
      update(self.model).where(self.model.id == item_id, self.model.is_active == True)  # noqa: E712
    ).values(**data).returning(self.model)
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance

  def delete(
    self,
    db: Session,
    item_id: uuid.UUID,
    delete_fn: Callable[[Session, uuid.UUID], Any] | None = None,
  ) -> Any:
    if delete_fn is not None:
      return delete_fn(db, item_id)
    now = datetime.now(timezone.utc)
    stmt = self._apply_scope(
      update(self.model).where(self.model.id == item_id, self.model.is_active == True)  # noqa: E712
    ).values(is_active=False, deleted_at=now, updated_at=now).returning(self.model)
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance

  def restore(
    self,
    db: Session,
    item_id: uuid.UUID,
    restore_fn: Callable[[Session, uuid.UUID], Any] | None = None,
  ) -> Any:
    if restore_fn is not None:
      return restore_fn(db, item_id)
    now = datetime.now(timezone.utc)
    stmt = self._apply_scope(
      update(self.model).where(self.model.id == item_id, self.model.is_active == False)  # noqa: E712
    ).values(is_active=True, deleted_at=None, updated_at=now).returning(self.model)
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance
