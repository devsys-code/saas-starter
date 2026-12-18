from datetime import datetime, timezone
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from mod.tnt.tnt.models import Tenant
from mod.usr.per.dto import PersonCreate, PersonUpdate
from mod.usr.per.models import Person
from mod.usr.usr.dto import UserCreate, UserUpdate
from mod.usr.usr.models import User
from mod.usr.usr.util import create_user_record, update_user_record, validate_user_delete
from utl.crud import BaseService
from utl.tenant import get_tenant_context


def create_person_record(
  db: Session,
  user_id: uuid.UUID,
  first_name: str,
  last_name: str,
  phone: str | None = None,
  flush_only: bool = False,
) -> Person:
  person = Person(
    user_id=user_id,
    first_name=first_name,
    last_name=last_name,
    phone=phone,
  )
  db.add(person)
  if flush_only:
    db.flush()
  else:
    db.commit()
    db.refresh(person)
  return person


def create_person_with_user(db: Session, dto: PersonCreate) -> Person:
  ctx = get_tenant_context()
  target_tenant_id = (
    (dto.tenant_id or (ctx.requested_tenant_id if ctx else None) or (ctx.tenant_id if ctx else None))
    if (ctx and ctx.role == 'tenant')
    else (ctx.tenant_id if ctx else None)
  )
  if target_tenant_id is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='tenant_id is required')
  tenant = db.scalar(select(Tenant).where(Tenant.id == target_tenant_id, Tenant.is_active == True))  # noqa: E712
  if tenant is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='tenant_id: not found or inactive')

  user = create_user_record(
    db,
    UserCreate(email=dto.email, password=dto.password, role=dto.role),
    tenant_id=target_tenant_id,
    flush_only=True,
  )
  person = create_person_record(
    db,
    user_id=user.id,
    first_name=dto.first_name,
    last_name=dto.last_name,
    phone=dto.phone,
    flush_only=True,
  )
  db.commit()
  db.refresh(person)
  return person


def update_person_with_user(base: BaseService, db: Session, item_id: uuid.UUID, dto: PersonUpdate) -> Person:
  person = base.detail(db, item_id, is_active=True)
  ctx = get_tenant_context()
  has_user_updates = any(v is not None for v in (dto.email, dto.password, dto.role))
  if ctx is not None and ctx.role == 'member' and has_user_updates:
    raise HTTPException(
      status_code=status.HTTP_403_FORBIDDEN,
      detail='Only admins can update user email, role, or password from person management',
    )

  if dto.first_name is not None:
    person.first_name = dto.first_name
  if dto.last_name is not None:
    person.last_name = dto.last_name
  if 'phone' in dto.model_fields_set:
    person.phone = dto.phone

  if has_user_updates:
    user = db.get(User, person.user_id)
    if user is None:
      raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Linked user not found')
    update_user_record(
      db,
      user,
      UserUpdate(
        **({'email': dto.email} if dto.email is not None else {}),
        **({'password': dto.password} if dto.password is not None else {}),
        **({'role': dto.role} if dto.role is not None else {}),
      ),
    )

  db.commit()
  db.refresh(person)
  return person


def delete_person_with_user(base: BaseService, db: Session, item_id: uuid.UUID) -> Person:
  person = base.detail(db, item_id, is_active=True)
  user = db.get(User, person.user_id)
  if user is None:
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail='Linked user not found')
  validate_user_delete(db, user)
  now = datetime.now(timezone.utc)
  user.is_active = False
  user.deleted_at = now
  person.is_active = False
  person.deleted_at = now
  db.commit()
  db.refresh(person)
  return person


def restore_person_with_user(base: BaseService, db: Session, item_id: uuid.UUID) -> Person:
  person = base.detail(db, item_id, is_active=False)
  user = db.get(User, person.user_id)
  if user is not None:
    user.is_active = True
    user.deleted_at = None
  person.is_active = True
  person.deleted_at = None
  db.commit()
  db.refresh(person)
  return person
