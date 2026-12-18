import uuid

from fastapi import APIRouter, Depends, Query, Request, status

from mod.sub.sub.dto import SubscriptionCreate, SubscriptionOut, SubscriptionUpdate
from mod.sub.sub.service import subscription_service
from utl.crud import MAX_PAGE_SIZE, PaginatedResponse
from utl.decorator import ActiveQuery, DbSession
from utl.tenant import require_roles

router = APIRouter(prefix='/api/subscription', tags=['Subscriptions'])


@router.get('/', response_model=PaginatedResponse[SubscriptionOut], name='listSubscription', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def list_subscription(
  db: DbSession,
  request: Request,
  page: int = Query(1, ge=1, le=1_000_000, description='Page number (starts at 1)'),
  size: int = Query(10, ge=0, le=MAX_PAGE_SIZE, description='Page size (1-1000). Use 0 to return all matching records.'),
  ordering: str | None = Query(None, description='Campos de ordenamiento'),
):
  _ = (page, size, ordering)
  return subscription_service.list_subscription(db, request.query_params)


@router.post('/create/', response_model=SubscriptionOut, status_code=status.HTTP_201_CREATED, name='createSubscription', dependencies=[Depends(require_roles('tenant', 'admin'))])
def create_subscription(db: DbSession, body: SubscriptionCreate):
  return subscription_service.create_subscription(db, body)


@router.get('/{item_id}/', response_model=SubscriptionOut, name='detailSubscription', dependencies=[Depends(require_roles('tenant', 'admin', 'member', 'viewer'))])
def detail_subscription(db: DbSession, item_id: uuid.UUID, is_active: ActiveQuery = True):
  return subscription_service.detail_subscription(db, item_id, is_active)


@router.patch('/{item_id}/update/', response_model=SubscriptionOut, name='updateSubscription', dependencies=[Depends(require_roles('tenant', 'admin'))])
def update_subscription(db: DbSession, item_id: uuid.UUID, body: SubscriptionUpdate):
  return subscription_service.update_subscription(db, item_id, body)


@router.patch('/{item_id}/delete/', response_model=SubscriptionOut, name='deleteSubscription', dependencies=[Depends(require_roles('tenant', 'admin'))])
def delete_subscription(db: DbSession, item_id: uuid.UUID):
  return subscription_service.delete_subscription(db, item_id)


@router.patch('/{item_id}/restore/', response_model=SubscriptionOut, name='restoreSubscription', dependencies=[Depends(require_roles('tenant', 'admin'))])
def restore_subscription(db: DbSession, item_id: uuid.UUID):
  return subscription_service.restore_subscription(db, item_id)
