from datetime import datetime
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator

from mod.usr.usr.dto import UserRole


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
  user_tenant_id: uuid.UUID | None = None
  user_email: str | None = None
  user_role: UserRole | None = None
  user_is_active: bool | None = None


class PersonCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  tenant_id: uuid.UUID | None = None
  email: str = Field(min_length=3, max_length=150)
  password: str = Field(min_length=6, max_length=255)
  role: UserRole = UserRole.MEMBER
  first_name: str = Field(min_length=1, max_length=80)
  last_name: str = Field(min_length=1, max_length=80)
  phone: str | None = Field(default=None, max_length=30)

  @field_validator('email', 'password', 'first_name', 'last_name', 'phone')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)

  @field_validator('email')
  @classmethod
  def normalize_email(cls, v: str) -> str:
    return v.lower()


class PersonUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  email: str | None = Field(default=None, min_length=3, max_length=150)
  password: str | None = Field(default=None, min_length=6, max_length=255)
  role: UserRole | None = None
  first_name: str | None = Field(default=None, min_length=1, max_length=80)
  last_name: str | None = Field(default=None, min_length=1, max_length=80)
  phone: str | None = Field(default=None, max_length=30)

  @field_validator('email', 'password', 'role', 'first_name', 'last_name', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('email', 'password', 'first_name', 'last_name', 'phone')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)

  @field_validator('email')
  @classmethod
  def normalize_email(cls, v: str | None) -> str | None:
    return v.lower() if v is not None else None
