from datetime import datetime
from typing import Annotated
import uuid

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator


def _reject_nul_str(value: str) -> str:
  if '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


NoNulStr = Annotated[str, AfterValidator(_reject_nul_str)]


class ExchangeRateOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  from_currency_id: uuid.UUID
  to_currency_id: uuid.UUID
  rate: float
  effective_at: datetime
  source: str | None = None
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class ExchangeRateCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  from_currency_id: uuid.UUID
  to_currency_id: uuid.UUID
  rate: float = Field(gt=0)
  effective_at: datetime
  source: NoNulStr | None = Field(default=None, max_length=50)


class ExchangeRateUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  from_currency_id: uuid.UUID | None = None
  to_currency_id: uuid.UUID | None = None
  rate: float | None = Field(default=None, gt=0)
  effective_at: datetime | None = None
  source: NoNulStr | None = Field(default=None, max_length=50)

  @field_validator('from_currency_id', 'to_currency_id', 'rate', 'effective_at', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v
