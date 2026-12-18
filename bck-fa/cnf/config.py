from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
  model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

  app_name: str = 'FastAPI Backend'
  app_version: str = '1.0.0'
  database_url: str
  cors_allowed_origins: str = ''
  max_body_bytes: int = 1_048_576
  db_pool_size: int = 5
  db_max_overflow: int = 5
  db_pool_recycle: int = 1800


settings = Settings()
