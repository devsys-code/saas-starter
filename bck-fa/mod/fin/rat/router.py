import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.fin.rat.dto import ExchangeRateCreate, ExchangeRateOut, ExchangeRateUpdate
from mod.fin.rat.service import exchange_rate_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/exchange-rate', tags=['ExchangeRates'])


@router.get('/', response_model=PaginatedResponse[ExchangeRateOut], name='listExchangeRate', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_exchange_rate(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(None, description='Campos de ordenamiento'),
):
  _ = (page, size, ordering)
  return exchange_rate_service.list_exchange_rate(db, request.query_params)


@router.post('/create/', response_model=ExchangeRateOut, status_code=status.HTTP_201_CREATED, name='createExchangeRate', dependencies=[Depends(require_roles('tenant'))])
def create_exchange_rate(db: DbSession, body: ExchangeRateCreate):
  return exchange_rate_service.create_exchange_rate(db, body)


@router.get('/{item_id}/', response_model=ExchangeRateOut, name='detailExchangeRate', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_exchange_rate(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return exchange_rate_service.detail_exchange_rate(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=ExchangeRateOut, name='updateExchangeRate', dependencies=[Depends(require_roles('tenant'))])
def update_exchange_rate(db: DbSession, item_id: uuid.UUID, body: ExchangeRateUpdate):
  return exchange_rate_service.update_exchange_rate(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=ExchangeRateOut, name='deleteExchangeRate', dependencies=[Depends(require_roles('tenant'))])
def delete_exchange_rate(db: DbSession, item_id: uuid.UUID):
  return exchange_rate_service.delete_exchange_rate(db, item_id)


@router.patch('/{item_id}/restore/', response_model=ExchangeRateOut, name='restoreExchangeRate', dependencies=[Depends(require_roles('tenant'))])
def restore_exchange_rate(db: DbSession, item_id: uuid.UUID):
  return exchange_rate_service.restore_exchange_rate(db, item_id)
