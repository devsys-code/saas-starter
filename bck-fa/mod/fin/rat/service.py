from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.fin.rat.dto import ExchangeRateCreate, ExchangeRateUpdate
from mod.fin.rat.filter import ExchangeRateFilter
from mod.fin.rat.models import ExchangeRate
from mod.fin.rat.util import prepare_exchange_rate_create, prepare_exchange_rate_update
from utl.crud import BaseService


class ExchangeRateService(BaseService):
  def __init__(self):
    super().__init__(ExchangeRate, ExchangeRateFilter)

  def list_exchange_rate(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_exchange_rate(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> ExchangeRate:
    return self.detail(db, item_id, is_active)

  def create_exchange_rate(self, db: Session, dto: ExchangeRateCreate) -> ExchangeRate:
    return self.create(db, dto, extra_data=prepare_exchange_rate_create(db, dto))

  def update_exchange_rate(self, db: Session, item_id: uuid.UUID, dto: ExchangeRateUpdate) -> ExchangeRate:
    return self.update(db, item_id, dto, pre_update=prepare_exchange_rate_update)

  def delete_exchange_rate(self, db: Session, item_id: uuid.UUID) -> ExchangeRate:
    return self.delete(db, item_id)

  def restore_exchange_rate(self, db: Session, item_id: uuid.UUID) -> ExchangeRate:
    return self.restore(db, item_id)


exchange_rate_service = ExchangeRateService()
