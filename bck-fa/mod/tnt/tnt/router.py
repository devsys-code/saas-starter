import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.tnt.tnt.dto import TenantOut, TenantRegister, TenantUpdate
from mod.tnt.tnt.service import tenant_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/tenant', tags=['Tenants'])


@router.get('/', response_model=PaginatedResponse[TenantOut], name='listTenant', dependencies=[Depends(require_roles('tenant'))])
def list_tenant(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(
    None,
    description='Campos: id, name, slug, is_active, created_at, updated_at, deleted_at; prefijo - para descendente',
  ),
):
  _ = (page, size, ordering)
  return tenant_service.list_tenant(db, request.query_params)


@router.post('/create/', status_code=status.HTTP_201_CREATED, name='createTenant')
def create_tenant(db: DbSession, body: TenantRegister):
  return tenant_service.create_tenant(db, body)


@router.get('/{item_id}/', response_model=TenantOut, name='detailTenant', dependencies=[Depends(require_roles('tenant'))])
def detail_tenant(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return tenant_service.detail_tenant(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=TenantOut, name='updateTenant', dependencies=[Depends(require_roles('tenant'))])
def update_tenant(db: DbSession, item_id: uuid.UUID, body: TenantUpdate):
  return tenant_service.update_tenant(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=TenantOut, name='deleteTenant', dependencies=[Depends(require_roles('tenant'))])
def delete_tenant(db: DbSession, item_id: uuid.UUID):
  return tenant_service.delete_tenant(db, item_id)


@router.patch('/{item_id}/restore/', response_model=TenantOut, name='restoreTenant', dependencies=[Depends(require_roles('tenant'))])
def restore_tenant(db: DbSession, item_id: uuid.UUID):
  return tenant_service.restore_tenant(db, item_id)
