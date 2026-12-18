from datetime import datetime
from enum import Enum
import uuid

from pydantic import BaseModel, ConfigDict, Field, field_validator


def _reject_nul(value: str | None) -> str | None:
  if value is not None and '\x00' in value:
    raise ValueError('NUL character is not allowed')
  return value


class UserRole(str, Enum):
  TENANT = 'tenant'
  ADMIN = 'admin'
  MEMBER = 'member'
  VIEWER = 'viewer'


class UserOut(BaseModel):
  model_config = ConfigDict(from_attributes=True)

  id: uuid.UUID
  tenant_id: uuid.UUID
  email: str
  role: UserRole
  is_active: bool
  created_at: datetime
  updated_at: datetime
  deleted_at: datetime | None = None


class UserCreate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  tenant_id: uuid.UUID | None = None
  email: str = Field(min_length=3, max_length=150)
  password: str = Field(min_length=6, max_length=255)
  role: UserRole = UserRole.MEMBER

  @field_validator('email', 'password')
  @classmethod
  def validate_text(cls, v: str) -> str:
    _reject_nul(v)
    return v

  @field_validator('email')
  @classmethod
  def normalize_email(cls, v: str) -> str:
    return v.lower()


class UserSelfUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  password: str | None = Field(default=None, min_length=6, max_length=255)

  @field_validator('password', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('password')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)


class UserUpdate(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  email: str | None = Field(default=None, min_length=3, max_length=150)
  password: str | None = Field(default=None, min_length=6, max_length=255)
  role: UserRole | None = None

  @field_validator('email', 'password', 'role', mode='before')
  @classmethod
  def reject_explicit_null(cls, v: object) -> object:
    if v is None:
      raise ValueError('Field cannot be null')
    return v

  @field_validator('email', 'password')
  @classmethod
  def validate_text(cls, v: str | None) -> str | None:
    return _reject_nul(v)

  @field_validator('email')
  @classmethod
  def normalize_email(cls, v: str | None) -> str | None:
    return v.lower() if v is not None else None
