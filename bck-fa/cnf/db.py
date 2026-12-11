from collections.abc import Generator
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse
import uuid

from sqlalchemy import Boolean, DateTime, Uuid, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from cnf.config import settings


def _normalize_sqlalchemy_url(raw_url: str) -> tuple[str, str]:
  parsed = urlparse(raw_url)
  scheme = 'postgresql+psycopg' if parsed.scheme in {'postgresql', 'postgres'} else parsed.scheme
  query = parse_qs(parsed.query)
  schema = query.pop('schema', ['public'])[0]
  clean_query = urlencode({k: v[0] for k, v in query.items()})
  sa_url = urlunparse(parsed._replace(scheme=scheme, query=clean_query))
  return sa_url, schema


_sa_url, _schema = _normalize_sqlalchemy_url(settings.database_url)
# Keep workers * (db_pool_size + db_max_overflow) < PostgreSQL max_connections.
engine = create_engine(
  _sa_url,
  connect_args={'options': f'-c search_path={_schema} -c timezone=UTC'} if _sa_url.startswith('postgresql') else {},
  pool_size=settings.db_pool_size,
  max_overflow=settings.db_max_overflow,
  pool_pre_ping=True,
  pool_recycle=settings.db_pool_recycle,
)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, expire_on_commit=False)


class Base(DeclarativeBase):
  pass


class BaseAuditMixin:
  id: Mapped[uuid.UUID] = mapped_column(Uuid(as_uuid=True), primary_key=True, default=uuid.uuid7)
  is_active: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False, index=True)
  created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False)
  updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc), nullable=False)
  deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


def get_db() -> Generator[Session, None, None]:
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()
