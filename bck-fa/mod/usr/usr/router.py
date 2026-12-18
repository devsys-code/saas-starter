import uuid

from fastapi import APIRouter, Depends

from mod.usr.usr.dto import UserOut, UserSelfUpdate
from mod.usr.usr.service import user_service
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(
  prefix='/api/user',
  tags=['Users'],
  dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))],
)


@router.get('/{item_id}/', response_model=UserOut, name='detailUser')
def detail_user(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return user_service.detail_user(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=UserOut, name='updateUser')
def update_user(db: DbSession, item_id: uuid.UUID, body: UserSelfUpdate):
  return user_service.update_user(db, item_id, body)
