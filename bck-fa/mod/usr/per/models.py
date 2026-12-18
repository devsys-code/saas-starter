import uuid

from sqlalchemy import ForeignKey, Index, String, text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from cnf.db import Base, BaseMixin


class Person(BaseMixin, Base):
  __tablename__ = 'usr_person'
  __table_args__ = (
    Index('ix_usr_person_created_at_desc', text('created_at DESC')),
    Index('ix_usr_person_active_created', 'is_active', text('created_at DESC')),
    Index('ix_usr_person_first_trgm', 'first_name', postgresql_using='gin', postgresql_ops={'first_name': 'gin_trgm_ops'}),
    Index('ix_usr_person_last_trgm', 'last_name', postgresql_using='gin', postgresql_ops={'last_name': 'gin_trgm_ops'}),
    Index('ix_usr_person_phone_trgm', 'phone', postgresql_using='gin', postgresql_ops={'phone': 'gin_trgm_ops'}),
  )

  user_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey('usr_user.id', ondelete='RESTRICT'), unique=True, nullable=False)
  first_name: Mapped[str] = mapped_column(String(80), nullable=False)
  last_name: Mapped[str] = mapped_column(String(80), nullable=False)
  phone: Mapped[str | None] = mapped_column(String(30), nullable=True)

  user = relationship('User', lazy='joined')

  @property
  def user_tenant_id(self) -> uuid.UUID | None:
    return self.user.tenant_id if self.user is not None else None

  @property
  def user_email(self) -> str | None:
    return self.user.email if self.user is not None else None

  @property
  def user_role(self) -> str | None:
    return self.user.role if self.user is not None else None

  @property
  def user_is_active(self) -> bool | None:
    return self.user.is_active if self.user is not None else None
