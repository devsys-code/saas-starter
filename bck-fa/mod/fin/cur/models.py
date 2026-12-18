from sqlalchemy import Boolean, Index, Integer, String, text
from sqlalchemy.orm import Mapped, mapped_column

from cnf.db import Base, BaseMixin


class Currency(BaseMixin, Base):
  __tablename__ = 'fin_currency'
  __table_args__ = (
    Index('ix_fin_currency_created_at_desc', text('created_at DESC')),
    Index('ix_fin_currency_active_created', 'is_active', text('created_at DESC')),
    Index('ix_fin_currency_code_trgm', 'code', postgresql_using='gin', postgresql_ops={'code': 'gin_trgm_ops'}),
    Index('ix_fin_currency_name_trgm', 'name', postgresql_using='gin', postgresql_ops={'name': 'gin_trgm_ops'}),
  )

  code: Mapped[str] = mapped_column(String(10), unique=True, nullable=False)
  name: Mapped[str] = mapped_column(String(80), nullable=False)
  symbol: Mapped[str] = mapped_column(String(10), nullable=False)
  decimals: Mapped[int] = mapped_column(Integer, default=2, nullable=False)
  is_base: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
  allows_subscription: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
