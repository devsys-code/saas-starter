from sqlalchemy import Index, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseAuditMixin


class Task(BaseAuditMixin, Base):
  __tablename__ = 'tsk_task'
  __table_args__ = (
    Index('ix_tsk_task_created_at_desc', text('created_at DESC')),
    Index('ix_tsk_task_active_created', 'is_active', text('created_at DESC')),
    Index('ix_tsk_task_title_trgm', 'title', postgresql_using='gin', postgresql_ops={'title': 'gin_trgm_ops'}),
    Index('ix_tsk_task_desc_trgm', 'description', postgresql_using='gin', postgresql_ops={'description': 'gin_trgm_ops'}),
  )

  title: Mapped[str] = mapped_column(String(200), nullable=False)
  description: Mapped[str | None] = mapped_column(Text, nullable=True)
  status: Mapped[str] = mapped_column(String(10), default='yellow', nullable=False, index=True)
