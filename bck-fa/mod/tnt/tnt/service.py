from typing import Any
import uuid

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from mod.tnt.tnt.dto import TenantOut, TenantRegister, TenantUpdate
from mod.tnt.tnt.filter import TenantFilter
from mod.tnt.tnt.models import Tenant
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from mod.uth.uth.router import build_auth_payload
from utl.crud import BaseService
from utl.security import hash_password


class TenantService(BaseService):
  def __init__(self):
    super().__init__(Tenant, TenantFilter)

  def list_tenant(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_tenant(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Tenant:
    return self.detail(db, item_id, is_active)

  def create_tenant(self, db: Session, dto: TenantRegister) -> dict[str, Any]:
    if db.scalar(select(Tenant).where(Tenant.slug == dto.slug)) is not None:
      raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Tenant slug already exists')

    tenant = Tenant(name=dto.name, slug=dto.slug)
    db.add(tenant)
    db.flush()

    user = User(tenant_id=tenant.id, email=dto.email.lower(), password=hash_password(dto.password), role='admin')
    db.add(user)
    db.flush()
    person = Person(user_id=user.id, first_name=dto.first_name, last_name=dto.last_name, phone=dto.phone)
    db.add(person)
    db.commit()
    db.refresh(tenant)
    db.refresh(user)
    db.refresh(person)
    out = TenantOut.model_validate(tenant).model_dump()
    return {**out, **build_auth_payload(tenant, user, person)}

  def update_tenant(self, db: Session, item_id: uuid.UUID, dto: TenantUpdate) -> Tenant:
    return self.update(db, item_id, dto)

  def delete_tenant(self, db: Session, item_id: uuid.UUID) -> Tenant:
    return self.delete(db, item_id)

  def restore_tenant(self, db: Session, item_id: uuid.UUID) -> Tenant:
    return self.restore(db, item_id)


tenant_service = TenantService()
