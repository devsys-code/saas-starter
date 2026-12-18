from datetime import datetime
from enum import Enum
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


class PaymentStatus(str, Enum):
  RED = 'red'
  YELLOW = 'yellow'
  GREEN = 'green'


class PaymentOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  subscription_id: uuid.UUID
  currency_id: uuid.UUID
  amount: float
  exchange_rate: float
  base_amount: float
  status: PaymentStatus
  paid_at: datetime | None = None
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class PaymentCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  subscription_id: uuid.UUID
  currency_id: uuid.UUID
  amount: float = Field(gt=0)
  exchange_rate: float = Field(default=1, gt=0)
  base_amount: float | None = Field(default=None, ge=0)
  status: PaymentStatus = PaymentStatus.GREEN
  paid_at: datetime | None = None


class PaymentUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  currency_id: uuid.UUID | None = None
  amount: float | None = Field(default=None, gt=0)
  exchange_rate: float | None = Field(default=None, gt=0)
  base_amount: float | None = Field(default=None, ge=0)
  status: PaymentStatus | None = None
  paid_at: datetime | None = None

  @field_validator('currency_id', 'amount', 'exchange_rate', 'base_amount', 'status', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v
