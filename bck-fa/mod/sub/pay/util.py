import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from mod.fin.cur.util import validate_active_currency
from mod.sub.pay.dto import PaymentCreate, PaymentUpdate
from mod.sub.sub.models import Subscription
from utl.tenant import get_tenant_context, resolve_tenant_scope


def prepare_payment_create(db: Session, dto: PaymentCreate) -> dict:
  tenant_id = resolve_tenant_scope(get_tenant_context())
  stmt = select(Subscription).where(Subscription.id == dto.subscription_id, Subscription.is_active == True)  # noqa: E712
  if tenant_id is not None:
    stmt = stmt.where(Subscription.tenant_id == tenant_id)
  if db.scalar(stmt) is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='subscription_id: not found or inactive')
  validate_active_currency(db, dto.currency_id, 'currency_id', require_subscription=True)
  base_amount = dto.base_amount if dto.base_amount is not None else round(dto.amount * dto.exchange_rate, 2)
  return {'base_amount': base_amount}


def prepare_payment_update(db: Session, _item_id: uuid.UUID, dto: PaymentUpdate) -> dict:
  if dto.currency_id is not None:
    validate_active_currency(db, dto.currency_id, 'currency_id', require_subscription=True)
  extra: dict = {}
  if dto.base_amount is None and dto.amount is not None and dto.exchange_rate is not None:
    extra['base_amount'] = round(dto.amount * dto.exchange_rate, 2)
  return extra
