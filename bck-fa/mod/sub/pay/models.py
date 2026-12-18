from datetime import datetime
from decimal import Decimal
import uuid

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class Payment(BaseMixin, Base):
  __tablename__ = 'sub_payment'
  __table_args__ = (
    Index('ix_sub_payment_created_desc', text('created_at DESC')),
    Index('ix_sub_payment_active_created', 'is_active', text('created_at DESC')),
  )

  subscription_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('sub_subscription.id', ondelete='RESTRICT'), nullable=False, index=True)
  currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
  amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
  exchange_rate: Mapped[Decimal] = mapped_column(Numeric(18, 6), default=1, nullable=False)
  base_amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False)
  status: Mapped[str] = mapped_column(String(30), default='green', nullable=False, index=True)
  paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
