import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.usr.usr.dto import UserCreate, UserOut, UserUpdate
from mod.usr.usr.service import user_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(
  prefix='/api/user',
  tags=['Users'],
  dependencies=[Depends(require_roles('tenant', 'admin'))],
)


@router.get('/', response_model=PaginatedResponse[UserOut], name='listUser')
def list_user(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(
    None,
    description='Campos: id, tenant_id, email, role, is_active, created_at, updated_at, deleted_at; prefijo - para descendente',
  ),
):
  _ = (page, size, ordering)
  return user_service.list_user(db, request.query_params)


@router.post('/create/', response_model=UserOut, status_code=status.HTTP_201_CREATED, name='createUser')
def create_user(db: DbSession, body: UserCreate):
  return user_service.create_user(db, body)


@router.get('/{item_id}/', response_model=UserOut, name='detailUser')
def detail_user(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return user_service.detail_user(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=UserOut, name='updateUser')
def update_user(db: DbSession, item_id: uuid.UUID, body: UserUpdate):
  return user_service.update_user(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=UserOut, name='deleteUser')
def delete_user(db: DbSession, item_id: uuid.UUID):
  return user_service.delete_user(db, item_id)


@router.patch('/{item_id}/restore/', response_model=UserOut, name='restoreUser')
def restore_user(db: DbSession, item_id: uuid.UUID):
  return user_service.restore_user(db, item_id)
