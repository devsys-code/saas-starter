import uuid

from sqlalchemy import ForeignKey, Index, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class Tenant(BaseMixin, Base):
  __tablename__ = 'tnt_tenant'
  __table_args__ = (
    Index('ix_tnt_tenant_created_at_desc', text('created_at DESC')),
    Index('ix_tnt_tenant_active_created', 'is_active', text('created_at DESC')),
    Index('ix_tnt_tenant_name_trgm', 'name', postgresql_using='gin', postgresql_ops={'name': 'gin_trgm_ops'}),
    Index('ix_tnt_tenant_slug_trgm', 'slug', postgresql_using='gin', postgresql_ops={'slug': 'gin_trgm_ops'}),
  )

  name: Mapped[str] = mapped_column(String(120), nullable=False)
  slug: Mapped[str] = mapped_column(String(80), unique=True, nullable=False)
  country_code: Mapped[str] = mapped_column(String(2), default='US', nullable=False, index=True)
  reference_currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
  currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
