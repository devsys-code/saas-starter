import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from mod.fin.cur.models import Currency


def validate_active_currency(
  db: Session,
  currency_id: uuid.UUID,
  field_name: str = 'currency_id',
  require_subscription: bool = False,
) -> Currency:
  currency = db.scalar(select(Currency).where(Currency.id == currency_id, Currency.is_active == True))  # noqa: E712
  if currency is None:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f'{field_name}: not found or inactive')
  if require_subscription and not currency.allows_subscription:
    raise HTTPException(
      status_code=status.HTTP_400_BAD_REQUEST,
      detail=f'{field_name}: currency does not allow subscriptions or payments',
    )
  return currency
