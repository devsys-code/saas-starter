import uuid

from sqlalchemy.orm import Session

from mod.fin.cur.util import validate_active_currency
from mod.sub.sub.dto import SubscriptionCreate, SubscriptionUpdate


def prepare_subscription_create(db: Session, dto: SubscriptionCreate) -> dict:
  validate_active_currency(db, dto.currency_id, 'currency_id', require_subscription=True)
  return {}


def prepare_subscription_update(db: Session, _item_id: uuid.UUID, dto: SubscriptionUpdate) -> dict:
  if dto.currency_id is not None:
    validate_active_currency(db, dto.currency_id, 'currency_id', require_subscription=True)
  return {}
