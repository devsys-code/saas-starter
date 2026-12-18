from datetime import datetime
from enum import Enum
from typing import Annotated
import uuid

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator


def _reject_nul(value: str) -> str:
  if '\x00' in value:
    raise ValueError('NUL characters are not allowed')
  return value


NoNulStr = Annotated[str, AfterValidator(_reject_nul)]


class TaskStatus(str, Enum):
  RED = 'red'
  YELLOW = 'yellow'
  GREEN = 'green'


class TaskOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  tenant_id: uuid.UUID
  user_id: uuid.UUID | None = None
  title: str
  description: str | None
  price: float
  status: TaskStatus
  due_date: datetime | None = None
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None


class TaskCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  tenant_id: uuid.UUID | None = None
  user_id: uuid.UUID | None = None
  title: NoNulStr = Field(min_length=1, max_length=150)
  description: NoNulStr | None = Field(default=None, max_length=2000)
  price: float = Field(default=0, ge=0)
  status: TaskStatus = TaskStatus.YELLOW
  due_date: datetime | None = None


class TaskUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  user_id: uuid.UUID | None = None
  title: NoNulStr | None = Field(default=None, min_length=1, max_length=150)
  description: NoNulStr | None = Field(default=None, max_length=2000)
  price: float | None = Field(default=None, ge=0)
  status: TaskStatus | None = None
  due_date: datetime | None = None

  @field_validator('title', 'price', 'status', mode='before')
  @classmethod
  def reject_explicit_null(cls, value):
    if value is None:
      raise ValueError('Field cannot be null')
    return value
