from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.usr.per.dto import PersonCreate, PersonUpdate
from mod.usr.per.filter import PersonFilter
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.crud import BaseService


class PersonService(BaseService):
  def __init__(self):
    super().__init__(
      Person,
      PersonFilter,
      member_field='user_id',
      tenant_via_rel=(User, 'user_id'),
      related_tenant_fields={'user_id': User},
    )

  def list_person(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_person(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Person:
    return self.detail(db, item_id, is_active)

  def create_person(self, db: Session, dto: PersonCreate) -> Person:
    return self.create(db, dto)

  def update_person(self, db: Session, item_id: uuid.UUID, dto: PersonUpdate) -> Person:
    return self.update(db, item_id, dto)

  def delete_person(self, db: Session, item_id: uuid.UUID) -> Person:
    return self.delete(db, item_id)

  def restore_person(self, db: Session, item_id: uuid.UUID) -> Person:
    return self.restore(db, item_id)


person_service = PersonService()
