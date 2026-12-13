import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.tsk.tsk.dto import TaskCreate, TaskOut, TaskUpdate
from mod.tsk.tsk.service import task_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/task', tags=['Tasks'])


@router.get('/', response_model=PaginatedResponse[TaskOut], name='listTask', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_task(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(
    None,
    description='Campos: id, tenant_id, user_id, title, description, status, is_active, created_at, updated_at, deleted_at; prefijo - para descendente',
  ),
):
  _ = (page, size, ordering)
  return task_service.list_task(db, request.query_params)


@router.post('/create/', response_model=TaskOut, status_code=status.HTTP_201_CREATED, name='createTask', dependencies=[Depends(require_roles('tenant', 'admin', 'member'))])
def create_task(db: DbSession, body: TaskCreate):
  return task_service.create_task(db, body)


@router.get('/{item_id}/', response_model=TaskOut, name='detailTask', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_task(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return task_service.detail_task(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=TaskOut, name='updateTask', dependencies=[Depends(require_roles('tenant', 'admin', 'member'))])
def update_task(db: DbSession, item_id: uuid.UUID, body: TaskUpdate):
  return task_service.update_task(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=TaskOut, name='deleteTask', dependencies=[Depends(require_roles('tenant', 'admin'))])
def delete_task(db: DbSession, item_id: uuid.UUID):
  return task_service.delete_task(db, item_id)


@router.patch('/{item_id}/restore/', response_model=TaskOut, name='restoreTask', dependencies=[Depends(require_roles('tenant', 'admin'))])
def restore_task(db: DbSession, item_id: uuid.UUID):
  return task_service.restore_task(db, item_id)
