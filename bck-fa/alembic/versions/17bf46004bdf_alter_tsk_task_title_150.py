"""alter_tsk_task_title_150

Revision ID: 17bf46004bdf
Revises: 0840d459305d
Create Date: 2026-12-12 17:11:27.572758

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '17bf46004bdf'
down_revision: Union[str, Sequence[str], None] = '0840d459305d'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  """Upgrade schema."""
  op.alter_column(
    'tsk_task',
    'title',
    existing_type=sa.String(length=200),
    type_=sa.String(length=150),
    existing_nullable=False,
  )


def downgrade() -> None:
  """Downgrade schema."""
  op.alter_column(
    'tsk_task',
    'title',
    existing_type=sa.String(length=150),
    type_=sa.String(length=200),
    existing_nullable=False,
  )
