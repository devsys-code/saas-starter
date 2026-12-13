import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
import random
import sys
import uuid

BASE_DIR = Path(__file__).resolve().parents[2]
if str(BASE_DIR) not in sys.path:
  sys.path.insert(0, str(BASE_DIR))

from sqlalchemy import delete, select
from cnf.db import SessionLocal
from mod.tnt.tnt.models import Tenant
from mod.tsk.tsk.models import Task
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.security import hash_password

STATUSES = ('red', 'yellow', 'green')
PREFIXES = (
  'Revisar arquitectura',
  'Optimizar consulta',
  'Actualizar documentación',
  'Corregir validación',
  'Implementar endpoint',
  'Configurar despliegue',
  'Auditar seguridad',
  'Refactorizar módulo',
)


def _get_or_create_demo_tenant(db) -> tuple[Tenant, list[uuid.UUID]]:
  tenant = db.scalar(select(Tenant).where(Tenant.slug == 'demo'))
  if tenant is None:
    tenant = Tenant(name='Demo Org', slug='demo')
    db.add(tenant)
    db.flush()

  user_specs = [
    ('admin@demo.local', 'admin', 'Admin', 'Demo'),
    ('member@demo.local', 'member', 'Member', 'Demo'),
  ]
  user_ids: list[uuid.UUID] = []
  for email, role, first_name, last_name in user_specs:
    user = db.scalar(select(User).where(User.tenant_id == tenant.id, User.email == email))
    if user is None:
      user = User(tenant_id=tenant.id, email=email, password=hash_password('DemoPass123!'), role=role)
      db.add(user)
      db.flush()
      db.add(Person(user_id=user.id, first_name=first_name, last_name=last_name))
    user_ids.append(user.id)

  return tenant, user_ids


def build_tasks(count: int, tenant_id: uuid.UUID, user_ids: list[uuid.UUID]) -> list[Task]:
  now = datetime.now(timezone.utc)
  rows: list[Task] = []
  for idx in range(1, count + 1):
    is_active = idx % 10 != 0
    created = now - timedelta(minutes=count - idx)
    deleted_at = None if is_active else created + timedelta(minutes=1)
    description = (
      None
      if idx % 7 == 0
      else f'Tarea generada automáticamente (#{idx:04d}) para pruebas de listado, filtros y paginación.'
    )
    rows.append(
      Task(
        id=uuid.uuid7(),
        tenant_id=tenant_id,
        user_id=user_ids[idx % len(user_ids)] if user_ids else None,
        title=f'{random.choice(PREFIXES)} #{idx:04d}',
        description=description,
        status=STATUSES[idx % len(STATUSES)],
        is_active=is_active,
        created_at=created,
        updated_at=deleted_at or created,
        deleted_at=deleted_at,
      )
    )
  return rows


def main() -> None:
  parser = argparse.ArgumentParser(description='Seed de tareas para bck-fa')
  parser.add_argument('--count', type=int, default=1000, help='Cantidad de registros a insertar')
  parser.add_argument('--clear', action='store_true', help='Vacía tablas en orden FK-seguro antes de insertar')
  args = parser.parse_args()

  with SessionLocal() as db:
    if args.clear:
      db.execute(delete(Task))
      db.execute(delete(Person))
      db.execute(delete(User))
      db.execute(delete(Tenant))
      db.flush()

    tenant, user_ids = _get_or_create_demo_tenant(db)
    tasks = build_tasks(args.count, tenant.id, user_ids)
    for start in range(0, len(tasks), 500):
      db.bulk_save_objects(tasks[start : start + 500])
    db.commit()

  print(f'[bck-fa] Insertadas {args.count} tareas en tsk_task (tenant={tenant.slug}).')


if __name__ == '__main__':
  main()
