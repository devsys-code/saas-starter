from typing import Any
import uuid

from sqlalchemy.orm import Session

from mod.tsk.tsk.dto import TaskCreate, TaskUpdate
from mod.tsk.tsk.filter import TaskFilter
from mod.tsk.tsk.models import Task
from mod.usr.usr.models import User
from utl.crud import BaseService


class TaskService(BaseService):
  def __init__(self):
    super().__init__(
      Task,
      TaskFilter,
      tenant_field='tenant_id',
      member_field='user_id',
      inject_tenant=True,
      inject_member_on_create=True,
      related_tenant_fields={'user_id': User},
    )

  def list_task(self, db: Session, query_params: Any, filter_class: Any = None) -> dict[str, Any]:
    return self.list(db, query_params, filter_class)

  def detail_task(self, db: Session, item_id: uuid.UUID, is_active: bool = True) -> Task:
    return self.detail(db, item_id, is_active)

  def create_task(self, db: Session, dto: TaskCreate) -> Task:
    return self.create(db, dto)

  def update_task(self, db: Session, item_id: uuid.UUID, dto: TaskUpdate) -> Task:
    return self.update(db, item_id, dto)

  def delete_task(self, db: Session, item_id: uuid.UUID) -> Task:
    return self.delete(db, item_id)

  def restore_task(self, db: Session, item_id: uuid.UUID) -> Task:
    return self.restore(db, item_id)


task_service = TaskService()
