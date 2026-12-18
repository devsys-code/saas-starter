from datetime import datetime
from decimal import Decimal
import uuid

from sqlalchemy import DateTime, ForeignKey, Index, Numeric, String, Text, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class Task(BaseMixin, Base):
  __tablename__ = 'tsk_task'
  __table_args__ = (
    Index('ix_tsk_task_created_at_desc', text('created_at DESC')),
    Index('ix_tsk_task_active_created', 'is_active', text('created_at DESC')),
    Index('ix_tsk_task_title_trgm', 'title', postgresql_using='gin', postgresql_ops={'title': 'gin_trgm_ops'}),
    Index('ix_tsk_task_desc_trgm', 'description', postgresql_using='gin', postgresql_ops={'description': 'gin_trgm_ops'}),
  )

  tenant_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('tnt_tenant.id', ondelete='RESTRICT'), nullable=False, index=True)
  user_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey('usr_user.id', ondelete='RESTRICT'), nullable=True, index=True)
  title: Mapped[str] = mapped_column(String(150), nullable=False)
  description: Mapped[str | None] = mapped_column(Text, nullable=True)
  price: Mapped[Decimal] = mapped_column(Numeric(10, 2), default=0, nullable=False)
  status: Mapped[str] = mapped_column(String(10), default='yellow', nullable=False, index=True)
  due_date: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
