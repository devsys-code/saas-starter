from datetime import datetime
from decimal import Decimal
import uuid

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class Subscription(BaseMixin, Base):
  __tablename__ = 'sub_subscription'
  __table_args__ = (
    Index('ix_sub_subscription_created_desc', text('created_at DESC')),
    Index('ix_sub_subscription_active_created', 'is_active', text('created_at DESC')),
    Index('ix_sub_subscription_plan_trgm', 'plan_name', postgresql_using='gin', postgresql_ops={'plan_name': 'gin_trgm_ops'}),
  )

  tenant_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('tnt_tenant.id', ondelete='RESTRICT'), unique=True, nullable=False, index=True)
  currency_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('fin_currency.id', ondelete='RESTRICT'), nullable=False, index=True)
  plan_name: Mapped[str] = mapped_column(String(50), nullable=False)
  amount: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0, nullable=False)
  status: Mapped[str] = mapped_column(String(30), default='green', nullable=False, index=True)
  start_date: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
  end_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
