import uuid

from sqlalchemy import ForeignKey, Index, String, UniqueConstraint, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class User(BaseMixin, Base):
  __tablename__ = 'usr_user'
  __table_args__ = (
    UniqueConstraint('tenant_id', 'email', name='uq_usr_user_tenant_email'),
    Index('ix_usr_user_created_at_desc', text('created_at DESC')),
    Index('ix_usr_user_active_created', 'is_active', text('created_at DESC')),
    Index('ix_usr_user_email_trgm', 'email', postgresql_using='gin', postgresql_ops={'email': 'gin_trgm_ops'}),
  )

  tenant_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('tnt_tenant.id', ondelete='RESTRICT'), nullable=False, index=True)
  email: Mapped[str] = mapped_column(String(150), nullable=False)
  password: Mapped[str] = mapped_column(String(255), nullable=False)
  role: Mapped[str] = mapped_column(String(30), default='member', nullable=False, index=True)
