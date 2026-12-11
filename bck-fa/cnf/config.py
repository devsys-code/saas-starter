from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
  model_config = SettingsConfigDict(env_file='.env', env_file_encoding='utf-8', extra='ignore')

  app_name: str = 'FastAPI Backend'
  app_version: str = '1.0.0'
  database_url: str = 'postgresql://postgres:admin123@localhost:5432/test002_fa?schema=public'
  cors_allowed_origins: str = 'http://localhost:4200,http://localhost:5173,http://127.0.0.1:4200,http://127.0.0.1:5173'
  max_body_bytes: int = 1_048_576
  db_pool_size: int = 5
  db_max_overflow: int = 5
  db_pool_recycle: int = 1800


settings = Settings()
