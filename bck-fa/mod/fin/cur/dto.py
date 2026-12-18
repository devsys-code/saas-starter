from datetime import datetime
from typing import Annotated
import uuid

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator


def _reject_nul_str(value: str) -> str:
  if '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


NoNulStr = Annotated[str, AfterValidator(_reject_nul_str)]


class CurrencyOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  code: str
  name: str
  symbol: str
  decimals: int
  is_base: bool
  allows_subscription: bool
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class CurrencyCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  code: NoNulStr = Field(min_length=1, max_length=10)
  name: NoNulStr = Field(min_length=1, max_length=80)
  symbol: NoNulStr = Field(min_length=1, max_length=10)
  decimals: int = Field(default=2, ge=0, le=6)
  is_base: bool = False
  allows_subscription: bool = True

  @field_validator('code')
  @classmethod
  def normalize_code(cls, v: str) -> str:
    return v.upper()


class CurrencyUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  code: NoNulStr | None = Field(default=None, min_length=1, max_length=10)
  name: NoNulStr | None = Field(default=None, min_length=1, max_length=80)
  symbol: NoNulStr | None = Field(default=None, min_length=1, max_length=10)
  decimals: int | None = Field(default=None, ge=0, le=6)
  is_base: bool | None = None
  allows_subscription: bool | None = None

  @field_validator('code', 'name', 'symbol', 'decimals', 'is_base', 'allows_subscription', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('code')
  @classmethod
  def normalize_code(cls, v: str | None) -> str | None:
    return v.upper() if v is not None else None
