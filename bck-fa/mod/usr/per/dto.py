from datetime import datetime
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _reject_nul(value: str | None) -> str | None:
  if value is not None and '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


class PersonOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  user_id: uuid.UUID
  first_name: str
  last_name: str
  phone: str | None = None
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class PersonCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  user_id: uuid.UUID
  first_name: str = Field(min_length=1, max_length=80)
  last_name: str = Field(min_length=1, max_length=80)
  phone: str | None = Field(default=None, max_length=30)

  @field_validator('first_name', 'last_name', 'phone')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)


class PersonUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  first_name: str | None = Field(default=None, min_length=1, max_length=80)
  last_name: str | None = Field(default=None, min_length=1, max_length=80)
  phone: str | None = Field(default=None, max_length=30)

  @field_validator('first_name', 'last_name', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('first_name', 'last_name', 'phone')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)
