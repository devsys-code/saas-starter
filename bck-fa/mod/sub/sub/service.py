from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.sub.sub.dto import SubscriptionCreate, SubscriptionUpdate
from mod.sub.sub.filter import SubscriptionFilter
from mod.sub.sub.models import Subscription
from mod.sub.sub.util import prepare_subscription_create, prepare_subscription_update
from utl.crud import BaseService


class SubscriptionService(BaseService):
  def __init__(self):
    super().__init__(Subscription, SubscriptionFilter, tenant_field='tenant_id', inject_tenant=True)

  def list_subscription(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_subscription(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Subscription:
    return self.detail(db, item_id, is_active)

  def create_subscription(self, db: Session, dto: SubscriptionCreate) -> Subscription:
    return self.create(db, dto, extra_data=prepare_subscription_create(db, dto))

  def update_subscription(self, db: Session, item_id: uuid.UUID, dto: SubscriptionUpdate) -> Subscription:
    return self.update(db, item_id, dto, pre_update=prepare_subscription_update)

  def delete_subscription(self, db: Session, item_id: uuid.UUID) -> Subscription:
    return self.delete(db, item_id)

  def restore_subscription(self, db: Session, item_id: uuid.UUID) -> Subscription:
    return self.restore(db, item_id)


subscription_service = SubscriptionService()
