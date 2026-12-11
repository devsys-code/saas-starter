from datetime import datetime, timezone
import math
import re
from typing import Any, Generic, TypeVar
import uuid

from fastapi import HTTPException, status
from pydantic import BaseModel
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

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


class BaseCrudService:
  def __init__(self, model: type[Any], filter_class: Any = None):
    self.model = model
    self.filter_class = filter_class

  def list(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    active_filter = filter_class or self.filter_class
    if active_filter is not None:
      active_filter.validate_params(query_params, extra_allowed={'page', 'size'})
    page, size = _parse_page_params(query_params)
    stmt = select(self.model)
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

  def detail(self, db: Session, item_id: uuid.UUID, is_active: bool | None = None) -> Any:
    stmt = select(self.model).where(self.model.id == item_id)
    if is_active is not None:
      stmt = stmt.where(self.model.is_active == is_active)
    instance = db.scalar(stmt)
    if instance is None:
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    return instance

  def create(self, db: Session, payload: BaseModel) -> Any:
    data = payload.model_dump()
    for key, value in data.items():
      if hasattr(value, 'value'):
        data[key] = value.value
    instance = self.model(**data)
    db.add(instance)
    db.commit()
    db.refresh(instance)
    return instance

  def update(self, db: Session, item_id: uuid.UUID, payload: BaseModel, exclude_unset: bool = True) -> Any:
    data = payload.model_dump(exclude_unset=exclude_unset)
    for key, value in data.items():
      if hasattr(value, 'value'):
        data[key] = value.value
    if not data:
      return self.detail(db, item_id, is_active=True)

    data['updated_at'] = datetime.now(timezone.utc)
    stmt = (
      update(self.model)
      .where(self.model.id == item_id, self.model.is_active == True)  # noqa: E712
      .values(**data)
      .returning(self.model)
    )
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance

  def delete(self, db: Session, item_id: uuid.UUID) -> Any:
    now = datetime.now(timezone.utc)
    stmt = (
      update(self.model)
      .where(self.model.id == item_id, self.model.is_active == True)  # noqa: E712
      .values(is_active=False, deleted_at=now, updated_at=now)
      .returning(self.model)
    )
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance

  def restore(self, db: Session, item_id: uuid.UUID) -> Any:
    now = datetime.now(timezone.utc)
    stmt = (
      update(self.model)
      .where(self.model.id == item_id, self.model.is_active == False)  # noqa: E712
      .values(is_active=True, deleted_at=None, updated_at=now)
      .returning(self.model)
    )
    instance = db.scalar(stmt)
    if instance is None:
      db.rollback()
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f'{self.model.__name__} not found')
    db.commit()
    return instance
