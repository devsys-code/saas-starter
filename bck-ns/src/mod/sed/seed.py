import argparse
from datetime import datetime, timedelta, timezone
from pathlib import Path
import random
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse
import uuid

import psycopg

BASE_DIR = Path(__file__).resolve().parents[3]
ENV_PATH = BASE_DIR / '.env'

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


def read_database_url() -> tuple[str, str]:
  if not ENV_PATH.exists():
    raise FileNotFoundError(f'No se encontró {ENV_PATH}')
  raw_url = ''
  for line in ENV_PATH.read_text(encoding='utf-8').splitlines():
    trimmed = line.strip()
    if not trimmed or trimmed.startswith('#') or '=' not in trimmed:
      continue
    key, val = trimmed.split('=', 1)
    if key.strip() == 'DATABASE_URL':
      raw_url = val.strip().strip('"').strip("'")
      break
  if not raw_url:
    raise RuntimeError('DATABASE_URL no está definida en bck-ns/.env')

  parsed = urlparse(raw_url)
  query = parse_qs(parsed.query)
  schema = query.pop('schema', ['public'])[0]
  clean_query = urlencode({k: v[0] for k, v in query.items()})
  clean_url = urlunparse(parsed._replace(query=clean_query))
  return clean_url, schema


def build_rows(count: int) -> list[tuple]:
  now = datetime.now(timezone.utc)
  rows: list[tuple] = []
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
      (
        str(uuid.uuid7()),
        f'{random.choice(PREFIXES)} #{idx:04d}',
        description,
        STATUSES[idx % len(STATUSES)],
        is_active,
        created,
        deleted_at or created,
        deleted_at,
      )
    )
  return rows


def main() -> None:
  parser = argparse.ArgumentParser(description='Seed de tareas para bck-ns')
  parser.add_argument('--count', type=int, default=1000, help='Cantidad de registros a insertar')
  parser.add_argument('--clear', action='store_true', help='Vacía tsk_task antes de insertar')
  args = parser.parse_args()

  db_url, schema = read_database_url()
  rows = build_rows(args.count)

  with psycopg.connect(db_url, options=f'-c search_path={schema} -c timezone=UTC') as conn:
    with conn.cursor() as cur:
      if args.clear:
        cur.execute('DELETE FROM tsk_task')
      cur.executemany(
        '''
        INSERT INTO tsk_task (
          id, title, description, status, is_active, created_at, updated_at, deleted_at
        ) VALUES (%s, %s, %s, %s::"TaskStatus", %s, %s, %s, %s)
        ''',
        rows,
      )
    conn.commit()

  print(f'[bck-ns] Insertadas {args.count} tareas en tsk_task.')


if __name__ == '__main__':
  main()
