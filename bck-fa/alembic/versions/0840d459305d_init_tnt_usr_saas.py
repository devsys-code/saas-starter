"""init_tnt_usr_saas

Revision ID: 0840d459305d
Revises: 6e8e3a51b623
Create Date: 2026-12-12 15:14:08.690619

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '0840d459305d'
down_revision: Union[str, Sequence[str], None] = '6e8e3a51b623'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
  op.execute('CREATE EXTENSION IF NOT EXISTS pg_trgm')
  op.create_table(
    'tnt_tenant',
    sa.Column('name', sa.String(length=120), nullable=False),
    sa.Column('slug', sa.String(length=80), nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('slug'),
  )
  op.create_index('ix_tnt_tenant_active_created', 'tnt_tenant', ['is_active', sa.literal_column('created_at DESC')], unique=False)
  op.create_index('ix_tnt_tenant_created_at_desc', 'tnt_tenant', [sa.literal_column('created_at DESC')], unique=False)
  op.create_index(op.f('ix_tnt_tenant_is_active'), 'tnt_tenant', ['is_active'], unique=False)
  op.create_index('ix_tnt_tenant_name_trgm', 'tnt_tenant', ['name'], unique=False, postgresql_using='gin', postgresql_ops={'name': 'gin_trgm_ops'})
  op.create_index('ix_tnt_tenant_slug_trgm', 'tnt_tenant', ['slug'], unique=False, postgresql_using='gin', postgresql_ops={'slug': 'gin_trgm_ops'})

  op.create_table(
    'usr_user',
    sa.Column('tenant_id', sa.UUID(), nullable=False),
    sa.Column('email', sa.String(length=150), nullable=False),
    sa.Column('password', sa.String(length=255), nullable=False),
    sa.Column('role', sa.String(length=30), nullable=False),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['tenant_id'], ['tnt_tenant.id'], ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('tenant_id', 'email', name='uq_usr_user_tenant_email'),
  )
  op.create_index('ix_usr_user_active_created', 'usr_user', ['is_active', sa.literal_column('created_at DESC')], unique=False)
  op.create_index('ix_usr_user_created_at_desc', 'usr_user', [sa.literal_column('created_at DESC')], unique=False)
  op.create_index('ix_usr_user_email_trgm', 'usr_user', ['email'], unique=False, postgresql_using='gin', postgresql_ops={'email': 'gin_trgm_ops'})
  op.create_index(op.f('ix_usr_user_is_active'), 'usr_user', ['is_active'], unique=False)
  op.create_index(op.f('ix_usr_user_role'), 'usr_user', ['role'], unique=False)
  op.create_index(op.f('ix_usr_user_tenant_id'), 'usr_user', ['tenant_id'], unique=False)

  op.create_table(
    'usr_person',
    sa.Column('user_id', sa.UUID(), nullable=False),
    sa.Column('first_name', sa.String(length=80), nullable=False),
    sa.Column('last_name', sa.String(length=80), nullable=False),
    sa.Column('phone', sa.String(length=30), nullable=True),
    sa.Column('id', sa.Uuid(), nullable=False),
    sa.Column('is_active', sa.Boolean(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), nullable=False),
    sa.Column('deleted_at', sa.DateTime(timezone=True), nullable=True),
    sa.ForeignKeyConstraint(['user_id'], ['usr_user.id'], ondelete='RESTRICT'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('user_id'),
  )
  op.create_index('ix_usr_person_active_created', 'usr_person', ['is_active', sa.literal_column('created_at DESC')], unique=False)
  op.create_index('ix_usr_person_created_at_desc', 'usr_person', [sa.literal_column('created_at DESC')], unique=False)
  op.create_index('ix_usr_person_first_trgm', 'usr_person', ['first_name'], unique=False, postgresql_using='gin', postgresql_ops={'first_name': 'gin_trgm_ops'})
  op.create_index(op.f('ix_usr_person_is_active'), 'usr_person', ['is_active'], unique=False)
  op.create_index('ix_usr_person_last_trgm', 'usr_person', ['last_name'], unique=False, postgresql_using='gin', postgresql_ops={'last_name': 'gin_trgm_ops'})
  op.create_index('ix_usr_person_phone_trgm', 'usr_person', ['phone'], unique=False, postgresql_using='gin', postgresql_ops={'phone': 'gin_trgm_ops'})

  op.execute(
    "INSERT INTO tnt_tenant (id, name, slug, is_active, created_at, updated_at) "
    "VALUES ('01950000-0000-7000-8000-000000000000', 'Default', 'default', true, now(), now()) "
    "ON CONFLICT (slug) DO NOTHING"
  )
  op.add_column('tsk_task', sa.Column('tenant_id', sa.UUID(), nullable=True))
  op.add_column('tsk_task', sa.Column('user_id', sa.UUID(), nullable=True))
  op.execute("UPDATE tsk_task SET tenant_id = '01950000-0000-7000-8000-000000000000' WHERE tenant_id IS NULL")
  op.alter_column('tsk_task', 'tenant_id', nullable=False)
  op.create_index(op.f('ix_tsk_task_tenant_id'), 'tsk_task', ['tenant_id'], unique=False)
  op.create_index(op.f('ix_tsk_task_user_id'), 'tsk_task', ['user_id'], unique=False)
  op.create_foreign_key('fk_tsk_task_tenant_id', 'tsk_task', 'tnt_tenant', ['tenant_id'], ['id'], ondelete='RESTRICT')
  op.create_foreign_key('fk_tsk_task_user_id', 'tsk_task', 'usr_user', ['user_id'], ['id'], ondelete='RESTRICT')


def downgrade() -> None:
  op.drop_constraint('fk_tsk_task_user_id', 'tsk_task', type_='foreignkey')
  op.drop_constraint('fk_tsk_task_tenant_id', 'tsk_task', type_='foreignkey')
  op.drop_index(op.f('ix_tsk_task_user_id'), table_name='tsk_task')
  op.drop_index(op.f('ix_tsk_task_tenant_id'), table_name='tsk_task')
  op.drop_column('tsk_task', 'user_id')
  op.drop_column('tsk_task', 'tenant_id')
  op.drop_index('ix_usr_person_phone_trgm', table_name='usr_person')
  op.drop_index('ix_usr_person_last_trgm', table_name='usr_person')
  op.drop_index(op.f('ix_usr_person_is_active'), table_name='usr_person')
  op.drop_index('ix_usr_person_first_trgm', table_name='usr_person')
  op.drop_index('ix_usr_person_created_at_desc', table_name='usr_person')
  op.drop_index('ix_usr_person_active_created', table_name='usr_person')
  op.drop_table('usr_person')
  op.drop_index(op.f('ix_usr_user_tenant_id'), table_name='usr_user')
  op.drop_index(op.f('ix_usr_user_role'), table_name='usr_user')
  op.drop_index(op.f('ix_usr_user_is_active'), table_name='usr_user')
  op.drop_index('ix_usr_user_email_trgm', table_name='usr_user')
  op.drop_index('ix_usr_user_created_at_desc', table_name='usr_user')
  op.drop_index('ix_usr_user_active_created', table_name='usr_user')
  op.drop_table('usr_user')
  op.drop_index('ix_tnt_tenant_slug_trgm', table_name='tnt_tenant')
  op.drop_index('ix_tnt_tenant_name_trgm', table_name='tnt_tenant')
  op.drop_index(op.f('ix_tnt_tenant_is_active'), table_name='tnt_tenant')
  op.drop_index('ix_tnt_tenant_created_at_desc', table_name='tnt_tenant')
  op.drop_index('ix_tnt_tenant_active_created', table_name='tnt_tenant')
  op.drop_table('tnt_tenant')
