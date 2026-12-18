from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.sub.pay.dto import PaymentCreate, PaymentUpdate
from mod.sub.pay.filter import PaymentFilter
from mod.sub.pay.models import Payment
from mod.sub.pay.util import prepare_payment_create, prepare_payment_update
from mod.sub.sub.models import Subscription
from utl.crud import BaseService


class PaymentService(BaseService):
  def __init__(self):
    super().__init__(
      Payment,
      PaymentFilter,
      tenant_via_rel=(Subscription, 'subscription_id'),
    )

  def list_payment(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_payment(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Payment:
    return self.detail(db, item_id, is_active)

  def create_payment(self, db: Session, dto: PaymentCreate) -> Payment:
    return self.create(db, dto, extra_data=prepare_payment_create(db, dto))

  def update_payment(self, db: Session, item_id: uuid.UUID, dto: PaymentUpdate) -> Payment:
    return self.update(db, item_id, dto, pre_update=prepare_payment_update)

  def delete_payment(self, db: Session, item_id: uuid.UUID) -> Payment:
    return self.delete(db, item_id)

  def restore_payment(self, db: Session, item_id: uuid.UUID) -> Payment:
    return self.restore(db, item_id)


payment_service = PaymentService()
