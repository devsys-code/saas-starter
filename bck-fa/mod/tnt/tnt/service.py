from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.tnt.tnt.dto import TenantRegister, TenantUpdate
from mod.tnt.tnt.filter import TenantFilter
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import create_tenant_with_owner
from utl.crud import BaseService


class TenantService(BaseService):
  def __init__(self):
    super().__init__(Tenant, TenantFilter)

  def list_tenant(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_tenant(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Tenant:
    return self.detail(db, item_id, is_active)

  def create_tenant(self, db: Session, dto: TenantRegister) -> dict[str, Any]:
    return self.create(db, dto, create_fn=create_tenant_with_owner)

  def update_tenant(self, db: Session, item_id: uuid.UUID, dto: TenantUpdate) -> Tenant:
    return self.update(db, item_id, dto)

  def delete_tenant(self, db: Session, item_id: uuid.UUID) -> Tenant:
    return self.delete(db, item_id)

  def restore_tenant(self, db: Session, item_id: uuid.UUID) -> Tenant:
    return self.restore(db, item_id)


tenant_service = TenantService()
