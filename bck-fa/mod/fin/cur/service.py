from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.fin.cur.dto import CurrencyCreate, CurrencyUpdate
from mod.fin.cur.filter import CurrencyFilter
from mod.fin.cur.models import Currency
from utl.crud import BaseService


class CurrencyService(BaseService):
  def __init__(self):
    super().__init__(Currency, CurrencyFilter)

  def list_currency(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_currency(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Currency:
    return self.detail(db, item_id, is_active)

  def create_currency(self, db: Session, dto: CurrencyCreate) -> Currency:
    return self.create(db, dto)

  def update_currency(self, db: Session, item_id: uuid.UUID, dto: CurrencyUpdate) -> Currency:
    return self.update(db, item_id, dto)

  def delete_currency(self, db: Session, item_id: uuid.UUID) -> Currency:
    return self.delete(db, item_id)

  def restore_currency(self, db: Session, item_id: uuid.UUID) -> Currency:
    return self.restore(db, item_id)


currency_service = CurrencyService()
