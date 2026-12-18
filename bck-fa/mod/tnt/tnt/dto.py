from datetime import datetime
from typing import Annotated
import uuid

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, field_validator


def _reject_nul(value: str | None) -> str | None:
  if value is not None and '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


def _reject_nul_str(value: str) -> str:
  if '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


NoNulStr = Annotated[str, AfterValidator(_reject_nul_str)]


class TenantOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  name: str
  slug: str
  country_code: str
  reference_currency_id: uuid.UUID
  currency_id: uuid.UUID
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class TenantCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  name: str = Field(min_length=1, max_length=120)
  slug: str = Field(min_length=1, max_length=80)
  email: str | None = Field(default=None, min_length=3, max_length=150)
  password: str | None = Field(default=None, min_length=6, max_length=255)
  first_name: str | None = Field(default=None, min_length=1, max_length=80)
  last_name: str | None = Field(default=None, min_length=1, max_length=80)
  phone: str | None = Field(default=None, max_length=30)

  @field_validator('name', 'slug', 'email', 'password', 'first_name', 'last_name', 'phone')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)

  @field_validator('slug')
  @classmethod
  def normalize_slug(cls, v: str) -> str:
    return v.lower()


class TenantRegister(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  name: NoNulStr = Field(min_length=1, max_length=120)
  slug: NoNulStr = Field(min_length=1, max_length=80)
  country_code: NoNulStr = Field(default='US', min_length=2, max_length=2)
  reference_currency_id: uuid.UUID | None = None
  currency_id: uuid.UUID | None = None
  email: NoNulStr = Field(min_length=3, max_length=150)
  password: NoNulStr = Field(min_length=6, max_length=255)
  first_name: NoNulStr = Field(min_length=1, max_length=80)
  last_name: NoNulStr = Field(min_length=1, max_length=80)
  phone: NoNulStr | None = Field(default=None, max_length=30)

  @field_validator('country_code')
  @classmethod
  def normalize_country_code(cls, v: str) -> str:
    return v.upper()

  @field_validator('slug')
  @classmethod
  def normalize_slug(cls, v: str) -> str:
    return v.lower()


class TenantUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  name: str | None = Field(default=None, min_length=1, max_length=120)
  slug: str | None = Field(default=None, min_length=1, max_length=80)
  country_code: str | None = Field(default=None, min_length=2, max_length=2)
  reference_currency_id: uuid.UUID | None = None
  currency_id: uuid.UUID | None = None

  @field_validator('name', 'slug', 'country_code', 'reference_currency_id', 'currency_id', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('name', 'slug')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)

  @field_validator('country_code')
  @classmethod
  def normalize_country_code(cls, v: str | None) -> str | None:
    return v.upper() if v is not None else None

  @field_validator('slug')
  @classmethod
  def normalize_slug(cls, v: str | None) -> str | None:
    return v.lower() if v is not None else None
