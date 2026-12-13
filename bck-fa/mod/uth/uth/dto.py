from pydantic import BaseModel, ConfigDict, Field


class LoginIn(BaseModel):
  model_config = ConfigDict(str_strip_whitespace=True, extra='forbid')

  email: str = Field(min_length=3, max_length=150)
  password: str = Field(min_length=1, max_length=255)
  tenant_slug: str | None = Field(default=None, min_length=1, max_length=80)
