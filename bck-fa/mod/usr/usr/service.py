import uuid

from sqlalchemy.orm import Session

from mod.usr.usr.dto import UserSelfUpdate
from mod.usr.usr.filter import UserFilter
from mod.usr.usr.models import User
from mod.usr.usr.util import assert_self_user_access, prepare_self_password_update
from utl.crud import BaseService


class UserService(BaseService):
  def __init__(self):
    super().__init__(User, UserFilter, tenant_field='tenant_id', inject_tenant=True)

  def detail_user(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> User:
    return self.detail(db, item_id, is_active, pre_detail=assert_self_user_access)

  def update_user(self, db: Session, item_id: uuid.UUID, dto: UserSelfUpdate) -> User:
    return self.update(db, item_id, dto, pre_update=prepare_self_password_update)


user_service = UserService()
