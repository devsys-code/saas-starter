import argparse
from datetime import datetime, timedelta, timezone
import os
from pathlib import Path
import random
import sys
import uuid

BASE_DIR = Path(__file__).resolve().parents[2]
if str(BASE_DIR) not in sys.path:
  sys.path.insert(0, str(BASE_DIR))

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cnf.settings')

import django

django.setup()

from django.db import transaction
from mod.tsk.tsk.models import Task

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


def build_tasks(count: int) -> list[Task]:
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
  parser = argparse.ArgumentParser(description='Seed de tareas para bck-dj')
  parser.add_argument('--count', type=int, default=1000, help='Cantidad de registros a insertar')
  parser.add_argument('--clear', action='store_true', help='Vacía tsk_task antes de insertar')
  args = parser.parse_args()

  with transaction.atomic():
    if args.clear:
      Task.objects.all().delete()
    tasks = build_tasks(args.count)
    Task.objects.bulk_create(tasks, batch_size=500)

  print(f'[bck-dj] Insertadas {args.count} tareas en tsk_task.')


if __name__ == '__main__':
  main()
