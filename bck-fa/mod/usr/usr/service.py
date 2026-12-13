from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from mod.usr.usr.dto import UserCreate, UserUpdate
from mod.usr.usr.filter import UserFilter
from mod.usr.usr.models import User
from utl.crud import BaseService
from utl.security import hash_password
from utl.tenant import get_tenant_context


class UserService(BaseService):
  def __init__(self):
    super().__init__(User, UserFilter, tenant_field='tenant_id', inject_tenant=True)

  def list_user(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_user(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> User:
    return self.detail(db, item_id, is_active)

  def create_user(self, db: Session, dto: UserCreate) -> User:
    ctx = get_tenant_context()
    if ctx is not None and ctx.role != 'tenant' and dto.role.value == 'tenant':
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only global tenant role can assign tenant role')
    return self.create(db, dto, extra_data={'password': hash_password(dto.password)})

  def _ensure_not_last_active_admin(self, db: Session, target: User, action_label: str) -> None:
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

  def update_user(self, db: Session, item_id: uuid.UUID, dto: UserUpdate) -> User:
    ctx = get_tenant_context()
    if ctx is not None and ctx.role != 'tenant' and dto.role is not None and dto.role.value == 'tenant':
      raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Only global tenant role can assign tenant role')
    if dto.role is not None and dto.role.value != 'admin':
      target = self.detail(db, item_id, is_active=True)
      self._ensure_not_last_active_admin(db, target, 'demote')
    extra = {'password': hash_password(dto.password)} if dto.password is not None else None
    return self.update(db, item_id, dto, extra_data=extra)

  def delete_user(self, db: Session, item_id: uuid.UUID) -> User:
    ctx = get_tenant_context()
    if ctx is not None and ctx.user_id == item_id:
      raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='Cannot delete your own user')
    target = self.detail(db, item_id, is_active=True)
    self._ensure_not_last_active_admin(db, target, 'delete')
    return self.delete(db, item_id)

  def restore_user(self, db: Session, item_id: uuid.UUID) -> User:
    return self.restore(db, item_id)


user_service = UserService()
