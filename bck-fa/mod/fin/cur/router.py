import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.fin.cur.dto import CurrencyCreate, CurrencyOut, CurrencyUpdate
from mod.fin.cur.service import currency_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/currency', tags=['Currencies'])


@router.get('/', response_model=PaginatedResponse[CurrencyOut], name='listCurrency', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_currency(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(None, description='Campos de ordenamiento'),
):
  _ = (page, size, ordering)
  return currency_service.list_currency(db, request.query_params)


@router.post('/create/', response_model=CurrencyOut, status_code=status.HTTP_201_CREATED, name='createCurrency', dependencies=[Depends(require_roles('tenant'))])
def create_currency(db: DbSession, body: CurrencyCreate):
  return currency_service.create_currency(db, body)


@router.get('/{item_id}/', response_model=CurrencyOut, name='detailCurrency', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_currency(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return currency_service.detail_currency(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=CurrencyOut, name='updateCurrency', dependencies=[Depends(require_roles('tenant'))])
def update_currency(db: DbSession, item_id: uuid.UUID, body: CurrencyUpdate):
  return currency_service.update_currency(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=CurrencyOut, name='deleteCurrency', dependencies=[Depends(require_roles('tenant'))])
def delete_currency(db: DbSession, item_id: uuid.UUID):
  return currency_service.delete_currency(db, item_id)


@router.patch('/{item_id}/restore/', response_model=CurrencyOut, name='restoreCurrency', dependencies=[Depends(require_roles('tenant'))])
def restore_currency(db: DbSession, item_id: uuid.UUID):
  return currency_service.restore_currency(db, item_id)
