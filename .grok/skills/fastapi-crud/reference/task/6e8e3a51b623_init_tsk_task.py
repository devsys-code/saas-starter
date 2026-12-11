"""init_tsk_task

Revision ID: 6e8e3a51b623
Revises:
Create Date: 2026-12-10 16:25:16.265729

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '6e8e3a51b623'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  """Upgrade schema."""
  op.execute('CREATE EXTENSION IF NOT EXISTS pg_trgm')
  bind = op.get_bind()
  inspector = sa.inspect(bind)
  if not inspector.has_table('tsk_task'):
    op.create_table(
      'tsk_task',
      sa.Column('id', sa.Uuid(), nullable=False),
      sa.Column('is_active', sa.Boolean(), nullable=False),
      sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
      sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
      sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
      sa.Column('title', sa.String(length=200), nullable=False),
      sa.Column('description', sa.Text(), nullable=True),
      sa.Column('status', sa.String(length=10), nullable=False),
      sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_tsk_task_is_active', 'tsk_task', ['is_active'], unique=False)
    op.create_index('ix_tsk_task_status', 'tsk_task', ['status'], unique=False)

  existing_indexes = {idx['name'] for idx in inspector.get_indexes('tsk_task')} if inspector.has_table('tsk_task') else set()
  if 'ix_tsk_task_active_created' not in existing_indexes:
    op.create_index('ix_tsk_task_active_created', 'tsk_task', ['is_active', sa.literal_column('created_at DESC')], unique=False)
  if 'ix_tsk_task_created_at_desc' not in existing_indexes:
    op.create_index('ix_tsk_task_created_at_desc', 'tsk_task', [sa.literal_column('created_at DESC')], unique=False)
  if 'ix_tsk_task_desc_trgm' not in existing_indexes:
    op.create_index('ix_tsk_task_desc_trgm', 'tsk_task', ['description'], unique=False, postgresql_using='gin', postgresql_ops={'description': 'gin_trgm_ops'})
  if 'ix_tsk_task_title_trgm' not in existing_indexes:
    op.create_index('ix_tsk_task_title_trgm', 'tsk_task', ['title'], unique=False, postgresql_using='gin', postgresql_ops={'title': 'gin_trgm_ops'})


def downgrade() -> None:
  """Downgrade schema."""
  op.drop_index('ix_tsk_task_title_trgm', table_name='tsk_task', postgresql_using='gin', postgresql_ops={'title': 'gin_trgm_ops'})
  op.drop_index('ix_tsk_task_desc_trgm', table_name='tsk_task', postgresql_using='gin', postgresql_ops={'description': 'gin_trgm_ops'})
  op.drop_index('ix_tsk_task_created_at_desc', table_name='tsk_task')
  op.drop_index('ix_tsk_task_active_created', table_name='tsk_task')
  op.drop_index('ix_tsk_task_status', table_name='tsk_task')
  op.drop_index('ix_tsk_task_is_active', table_name='tsk_task')
  op.drop_table('tsk_task')
