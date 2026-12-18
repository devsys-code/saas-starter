from datetime import datetime
from decimal import Decimal
import uuid

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class ExchangeRate(BaseMixin, Base):
  __tablename__ = 'fin_exchange_rate'
  __table_args__ = (
    Index('ix_fin_exchange_rate_created_desc', text('created_at DESC')),
    Index('ix_fin_exchange_rate_active_created', 'is_active', text('created_at DESC')),
    Index('ix_fin_exchange_rate_eff_desc', text('effective_at DESC')),
    Index('ix_fin_exchange_rate_source_trgm', 'source', postgresql_using='gin', postgresql_ops={'source': 'gin_trgm_ops'}),
  )

  from_currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
  to_currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
  rate: Mapped[Decimal] = mapped_column(Numeric(18, 6), nullable=False)
  effective_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
  source: Mapped[str | None] = mapped_column(String(50), nullable=True)
