import argparse
from datetime import datetime, timedelta, timezone
import hashlib
import os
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


def hash_password(password: str) -> str:
  salt = os.urandom(16).hex()
  derived = hashlib.scrypt(
    password.encode('utf-8'),
    salt=salt.encode('utf-8'),
    n=16384,
    r=8,
    p=1,
    dklen=64,
  ).hex()
  return f'scrypt${salt}${derived}'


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


def ensure_demo_tenant(cur: psycopg.Cursor, now: datetime) -> tuple[str, list[str | None]]:
  cur.execute("SELECT id FROM tnt_tenant WHERE slug = 'demo' LIMIT 1")
  row = cur.fetchone()
  if row:
    tenant_id = str(row[0])
  else:
    tenant_id = str(uuid.uuid7())
    cur.execute(
      '''
      INSERT INTO tnt_tenant (id, name, slug, is_active, created_at, updated_at, deleted_at)
      VALUES (%s, %s, %s, %s, %s, %s, %s)
      ''',
      (tenant_id, 'Demo Tenant', 'demo', True, now, now, None),
    )

  demo_users = (
    ('admin@demo.com', 'admin', 'Demo', 'Admin'),
    ('member@demo.com', 'member', 'Demo', 'Member'),
    ('viewer@demo.com', 'viewer', 'Demo', 'Viewer'),
  )
  assignable_user_ids: list[str | None] = [None]
  password_hash = hash_password('Demo123!')

  for email, role, first_name, last_name in demo_users:
    cur.execute(
      'SELECT id FROM usr_user WHERE tenant_id = %s AND email = %s LIMIT 1',
      (tenant_id, email),
    )
    user_row = cur.fetchone()
    if user_row:
      user_id = str(user_row[0])
    else:
      user_id = str(uuid.uuid7())
      cur.execute(
        '''
        INSERT INTO usr_user (id, tenant_id, email, password, role, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s::"UserRole", %s, %s, %s, %s)
        ''',
        (user_id, tenant_id, email, password_hash, role, True, now, now, None),
      )
      cur.execute(
        '''
        INSERT INTO usr_person (id, user_id, first_name, last_name, phone, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
        ''',
        (str(uuid.uuid7()), user_id, first_name, last_name, None, True, now, now, None),
      )
    if role in ('admin', 'member'):
      assignable_user_ids.append(user_id)

  return tenant_id, assignable_user_ids


def build_rows(count: int, tenant_id: str, user_ids: list[str | None]) -> list[tuple]:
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
        tenant_id,
        user_ids[idx % len(user_ids)],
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
  parser.add_argument('--clear', action='store_true', help='Vacía tablas antes de insertar')
  args = parser.parse_args()

  db_url, schema = read_database_url()
  now = datetime.now(timezone.utc)

  with psycopg.connect(db_url, options=f'-c search_path={schema} -c timezone=UTC') as conn:
    with conn.cursor() as cur:
      if args.clear:
        cur.execute('DELETE FROM tsk_task')
        cur.execute('DELETE FROM usr_person')
        cur.execute('DELETE FROM usr_user')
        cur.execute('DELETE FROM tnt_tenant')
      tenant_id, user_ids = ensure_demo_tenant(cur, now)
      rows = build_rows(args.count, tenant_id, user_ids)
      cur.executemany(
        '''
        INSERT INTO tsk_task (
          id, tenant_id, user_id, title, description, status, is_active, created_at, updated_at, deleted_at
        ) VALUES (%s, %s, %s, %s, %s, %s::"TaskStatus", %s, %s, %s, %s)
        ''',
        rows,
      )
    conn.commit()

  print(f'[bck-ns] Insertadas {args.count} tareas en tsk_task (tenant demo).')


if __name__ == '__main__':
  main()
