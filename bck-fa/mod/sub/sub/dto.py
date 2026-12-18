from datetime import datetime
from enum import Enum
from typing import Annotated
import uuid

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator


def _reject_nul_str(value: str) -> str:
  if '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


NoNulStr = Annotated[str, AfterValidator(_reject_nul_str)]


class SubscriptionStatus(str, Enum):
  RED = 'red'
  YELLOW = 'yellow'
  GREEN = 'green'


class SubscriptionOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  tenant_id: uuid.UUID
  currency_id: uuid.UUID
  plan_name: str
  amount: float
  status: SubscriptionStatus
  start_date: datetime
  end_date: datetime | None = None
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class SubscriptionCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  tenant_id: uuid.UUID | None = None
  currency_id: uuid.UUID
  plan_name: NoNulStr = Field(min_length=1, max_length=50)
  amount: float = Field(default=0, ge=0)
  status: SubscriptionStatus = SubscriptionStatus.GREEN
  start_date: datetime
  end_date: datetime | None = None


class SubscriptionUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  currency_id: uuid.UUID | None = None
  plan_name: NoNulStr | None = Field(default=None, min_length=1, max_length=50)
  amount: float | None = Field(default=None, ge=0)
  status: SubscriptionStatus | None = None
  start_date: datetime | None = None
  end_date: datetime | None = None

  @field_validator('currency_id', 'plan_name', 'amount', 'status', 'start_date', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v
