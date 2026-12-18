from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from mod.usr.usr.dto import UserCreate, UserSelfUpdate, UserUpdate
from mod.usr.usr.models import User
from utl.security import hash_password
from utl.tenant import get_tenant_context


def assert_self_user_access(item_id: uuid.UUID) -> None:
  ctx = get_tenant_context()
  if ctx is not None and ctx.user_id != item_id:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='You can only access or update your own user')


def assert_can_assign_role(role: Any) -> None:
  ctx = get_tenant_context()
  if ctx is not None and ctx.role != 'tenant' and role is not None and role.value == 'tenant':
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only global tenant role can assign tenant role')


def ensure_not_last_active_admin(db: Session, target: User, action_label: str) -> None:
  if target.role != 'admin':
    return
  active_admins = (
    db.scalar(
      select(func.count())
      .select_from(User)
      .where(
        User.tenant_id == target.tenant_id,
        User.role == 'admin',
        User.is_active == True,  # noqa: E712
      )
    )
    or 0
  )
  if active_admins <= 1:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail=f'Cannot {action_label} the last active admin',
    )


def prepare_self_password_update(_db: Session, item_id: uuid.UUID, dto: UserSelfUpdate) -> dict[str, Any] | None:
  assert_self_user_access(item_id)
  return {'password': hash_password(dto.password)} if dto.password is not None else None


def create_user_record(db: Session, dto: UserCreate, tenant_id: uuid.UUID, flush_only: bool = False) -> User:
  assert_can_assign_role(dto.role)
  user = User(
    tenant_id=tenant_id,
    email=dto.email.lower(),
    password=hash_password(dto.password),
    role=dto.role.value,
  )
  db.add(user)
  if flush_only:
    db.flush()
  else:
    db.commit()
    db.refresh(user)
  return user


def update_user_record(db: Session, target: User, dto: UserUpdate) -> User:
  assert_can_assign_role(dto.role)
  if dto.role is not None and dto.role.value != 'admin':
    ensure_not_last_active_admin(db, target, 'demote')
  if dto.email is not None:
    target.email = dto.email.lower()
  if dto.password is not None:
    target.password = hash_password(dto.password)
  if dto.role is not None:
    target.role = dto.role.value
  return target


def validate_user_delete(db: Session, target: User) -> None:
  ctx = get_tenant_context()
  if ctx is not None and ctx.user_id == target.id:
    raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='You cannot delete your own user')
  ensure_not_last_active_admin(db, target, 'delete')
