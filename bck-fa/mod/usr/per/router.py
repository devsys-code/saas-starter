import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.usr.per.dto import PersonCreate, PersonOut, PersonUpdate
from mod.usr.per.service import person_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/person', tags=['Persons'])


@router.get('/', response_model=PaginatedResponse[PersonOut], name='listPerson', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_person(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(
    None,
    description='Campos: id, user_id, first_name, last_name, phone, is_active, created_at, updated_at, deleted_at; prefijo - para descendente',
  ),
):
  _ = (page, size, ordering)
  return person_service.list_person(db, request.query_params)


@router.post('/create/', response_model=PersonOut, status_code=status.HTTP_201_CREATED, name='createPerson', dependencies=[Depends(require_roles('tenant', 'admin'))])
def create_person(db: DbSession, body: PersonCreate):
  return person_service.create_person(db, body)


@router.get('/{item_id}/', response_model=PersonOut, name='detailPerson', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_person(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return person_service.detail_person(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=PersonOut, name='updatePerson', dependencies=[Depends(require_roles('tenant', 'admin', 'member'))])
def update_person(db: DbSession, item_id: uuid.UUID, body: PersonUpdate):
  return person_service.update_person(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=PersonOut, name='deletePerson', dependencies=[Depends(require_roles('tenant', 'admin'))])
def delete_person(db: DbSession, item_id: uuid.UUID):
  return person_service.delete_person(db, item_id)


@router.patch('/{item_id}/restore/', response_model=PersonOut, name='restorePerson', dependencies=[Depends(require_roles('tenant', 'admin'))])
def restore_person(db: DbSession, item_id: uuid.UUID):
  return person_service.restore_person(db, item_id)
