import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from mod.fin.cur.util import validate_active_currency
from mod.fin.rat.dto import ExchangeRateCreate, ExchangeRateUpdate


def prepare_exchange_rate_create(db: Session, dto: ExchangeRateCreate) -> dict:
  if dto.from_currency_id == dto.to_currency_id:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='to_currency_id: must be different from from_currency_id')
  validate_active_currency(db, dto.from_currency_id, 'from_currency_id')
  validate_active_currency(db, dto.to_currency_id, 'to_currency_id')
  return {}


def prepare_exchange_rate_update(db: Session, _item_id: uuid.UUID, dto: ExchangeRateUpdate) -> dict:
  if dto.from_currency_id and dto.to_currency_id and dto.from_currency_id == dto.to_currency_id:
    raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail='to_currency_id: must be different from from_currency_id')
  if dto.from_currency_id:
    validate_active_currency(db, dto.from_currency_id, 'from_currency_id')
  if dto.to_currency_id:
    validate_active_currency(db, dto.to_currency_id, 'to_currency_id')
  return {}
