import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.sub.pay.dto import PaymentCreate, PaymentOut, PaymentUpdate
from mod.sub.pay.service import payment_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/payment', tags=['Payments'])


@router.get('/', response_model=PaginatedResponse[PaymentOut], name='listPayment', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_payment(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(None, description='Campos de ordenamiento'),
):
  _ = (page, size, ordering)
  return payment_service.list_payment(db, request.query_params)


@router.post('/create/', response_model=PaymentOut, status_code=status.HTTP_201_CREATED, name='createPayment', dependencies=[Depends(require_roles('tenant', 'admin'))])
def create_payment(db: DbSession, body: PaymentCreate):
  return payment_service.create_payment(db, body)


@router.get('/{item_id}/', response_model=PaymentOut, name='detailPayment', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_payment(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return payment_service.detail_payment(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=PaymentOut, name='updatePayment', dependencies=[Depends(require_roles('tenant', 'admin'))])
def update_payment(db: DbSession, item_id: uuid.UUID, body: PaymentUpdate):
  return payment_service.update_payment(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=PaymentOut, name='deletePayment', dependencies=[Depends(require_roles('tenant', 'admin'))])
def delete_payment(db: DbSession, item_id: uuid.UUID):
  return payment_service.delete_payment(db, item_id)


@router.patch('/{item_id}/restore/', response_model=PaymentOut, name='restorePayment', dependencies=[Depends(require_roles('tenant', 'admin'))])
def restore_payment(db: DbSession, item_id: uuid.UUID):
  return payment_service.restore_payment(db, item_id)
