import argparse
from datetime import datetime, timedelta, timezone
from decimal import Decimal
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

CURRENCIES = (
  ('USD', 'Dólar estadounidense', '$', 2, True, True),
  ('EUR', 'Euro', '€', 2, False, True),
  ('VES', 'Bolívar venezolano', 'Bs.', 2, False, False),
)

RATES = (
  ('USD', 'EUR', Decimal('0.920000'), 'ECB'),
  ('EUR', 'USD', Decimal('1.087000'), 'ECB'),
  ('USD', 'VES', Decimal('45.500000'), 'BCV'),
  ('EUR', 'VES', Decimal('49.450000'), 'BCV'),
)

TENANT_SPECS = (
  {
    'name': 'CoreOps España',
    'slug': 'es-madrid',
    'country_code': 'ES',
    'ref_cur': 'EUR',
    'local_cur': 'EUR',
    'plan_name': 'pro',
    'sub_amount': Decimal('49.00'),
    'sub_status': 'green',
    'pay_rate': Decimal('1.087000'),
    'pay_base': Decimal('53.26'),
    'users': (
      ('admin@es.demo.local', 'admin', 'Carlos', 'García'),
      ('member@es.demo.local', 'member', 'Lucía', 'Fernández'),
      ('viewer@es.demo.local', 'viewer', 'Mateo', 'López'),
    ),
  },
  {
    'name': 'CoreOps Venezuela',
    'slug': 've-caracas',
    'country_code': 'VE',
    'ref_cur': 'USD',
    'local_cur': 'VES',
    'plan_name': 'basic',
    'sub_amount': Decimal('29.00'),
    'sub_status': 'yellow',
    'pay_rate': Decimal('1.000000'),
    'pay_base': Decimal('29.00'),
    'users': (
      ('admin@ve.demo.local', 'admin', 'Andrea', 'Mendoza'),
      ('member@ve.demo.local', 'member', 'José', 'Rojas'),
      ('viewer@ve.demo.local', 'viewer', 'Valeria', 'Pérez'),
    ),
  },
  {
    'name': 'CoreOps USA',
    'slug': 'us-miami',
    'country_code': 'US',
    'ref_cur': 'USD',
    'local_cur': 'USD',
    'plan_name': 'enterprise',
    'sub_amount': Decimal('99.00'),
    'sub_status': 'green',
    'pay_rate': Decimal('1.000000'),
    'pay_base': Decimal('99.00'),
    'users': (
      ('tenant@us.demo.local', 'tenant', 'Global', 'Platform'),
      ('admin@us.demo.local', 'admin', 'Sarah', 'Miller'),
      ('member@us.demo.local', 'member', 'David', 'Wilson'),
      ('viewer@us.demo.local', 'viewer', 'Emily', 'Clark'),
    ),
  },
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


def ensure_currencies_and_rates(cur: psycopg.Cursor, now: datetime) -> dict[str, str]:
  currency_ids: dict[str, str] = {}
  for code, name, symbol, decimals, is_base, allows_sub in CURRENCIES:
    cur.execute('SELECT id FROM fin_currency WHERE code = %s LIMIT 1', (code,))
    row = cur.fetchone()
    if row:
      currency_ids[code] = str(row[0])
    else:
      cid = str(uuid.uuid7())
      cur.execute(
        '''
        INSERT INTO fin_currency (id, code, name, symbol, decimals, is_base, allows_subscription, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ''',
        (cid, code, name, symbol, decimals, is_base, allows_sub, True, now, now, None),
      )
      currency_ids[code] = cid

  for from_code, to_code, rate, source in RATES:
    cur.execute(
      '''
      INSERT INTO fin_exchange_rate (id, from_currency_id, to_currency_id, rate, effective_at, source, is_active, created_at, updated_at, deleted_at)
      VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
      ''',
      (str(uuid.uuid7()), currency_ids[from_code], currency_ids[to_code], rate, now, source, True, now, now, None),
    )
  return currency_ids


def ensure_tenants_and_billing(
  cur: psycopg.Cursor,
  now: datetime,
  currency_ids: dict[str, str],
) -> list[tuple[str, str, list[str | None]]]:
  password_hash = hash_password('Demo123!')
  seeded: list[tuple[str, str, list[str | None]]] = []

  for spec in TENANT_SPECS:
    slug = spec['slug']
    cur.execute('SELECT id FROM tnt_tenant WHERE slug = %s LIMIT 1', (slug,))
    row = cur.fetchone()
    if row:
      tenant_id = str(row[0])
    else:
      tenant_id = str(uuid.uuid7())
      cur.execute(
        '''
        INSERT INTO tnt_tenant (id, name, slug, country_code, reference_currency_id, currency_id, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        ''',
        (
          tenant_id,
          spec['name'],
          slug,
          spec['country_code'],
          currency_ids[spec['ref_cur']],
          currency_ids[spec['local_cur']],
          True,
          now,
          now,
          None,
        ),
      )

    cur.execute('SELECT id FROM sub_subscription WHERE tenant_id = %s LIMIT 1', (tenant_id,))
    sub_row = cur.fetchone()
    if not sub_row:
      sub_id = str(uuid.uuid7())
      ref_cur_id = currency_ids[spec['ref_cur']]
      cur.execute(
        '''
        INSERT INTO sub_subscription (id, tenant_id, currency_id, plan_name, amount, status, start_date, end_date, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s, %s::"SubscriptionStatus", %s, %s, %s, %s, %s, %s)
        ''',
        (
          sub_id,
          tenant_id,
          ref_cur_id,
          spec['plan_name'],
          spec['sub_amount'],
          spec['sub_status'],
          now - timedelta(days=10),
          now + timedelta(days=20),
          True,
          now,
          now,
          None,
        ),
      )
      cur.execute(
        '''
        INSERT INTO sub_payment (id, subscription_id, currency_id, amount, exchange_rate, base_amount, status, paid_at, is_active, created_at, updated_at, deleted_at)
        VALUES (%s, %s, %s, %s, %s, %s, %s::"PaymentStatus", %s, %s, %s, %s, %s)
        ''',
        (
          str(uuid.uuid7()),
          sub_id,
          ref_cur_id,
          spec['sub_amount'],
          spec['pay_rate'],
          spec['pay_base'],
          'green',
          now - timedelta(days=10),
          True,
          now,
          now,
          None,
        ),
      )

    assignable: list[str | None] = [None]
    for email, role, first_name, last_name in spec['users']:
      cur.execute('SELECT id FROM usr_user WHERE tenant_id = %s AND email = %s LIMIT 1', (tenant_id, email))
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
        assignable.append(user_id)

    seeded.append((tenant_id, slug, assignable))
  return seeded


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
    price = Decimal(f'{((idx * 7) % 200) + 10}.00')
    due_date = None if idx % 5 == 0 else now + timedelta(days=(idx % 30) + 1)
    rows.append((
      str(uuid.uuid7()),
      tenant_id,
      user_ids[idx % len(user_ids)] if user_ids else None,
      f'{random.choice(PREFIXES)} #{idx:04d}',
      description,
      price,
      STATUSES[idx % len(STATUSES)],
      due_date,
      is_active,
      created,
      deleted_at or created,
      deleted_at,
    ))
  return rows


def main() -> None:
  parser = argparse.ArgumentParser(description='Seed multi-país (ES, VE, US) para bck-ns')
  parser.add_argument('--count', type=int, default=100, help='Cantidad de tareas por tenant')
  parser.add_argument('--clear', action='store_true', help='Vacía tablas antes de insertar')
  args = parser.parse_args()

  db_url, schema = read_database_url()
  now = datetime.now(timezone.utc)

  with psycopg.connect(db_url) as conn:
    with conn.cursor() as cur:
      cur.execute(f'SET search_path TO "{schema}"')
      if args.clear:
        cur.execute(
          'TRUNCATE TABLE sub_payment, sub_subscription, tsk_task, usr_person, usr_user, tnt_tenant, fin_exchange_rate, fin_currency CASCADE'
        )
      currency_ids = ensure_currencies_and_rates(cur, now)
      tenants = ensure_tenants_and_billing(cur, now, currency_ids)
      total_tasks = 0
      for tenant_id, _slug, user_ids in tenants:
        rows = build_rows(args.count, tenant_id, user_ids)
        cur.executemany(
          '''
          INSERT INTO tsk_task (id, tenant_id, user_id, title, description, price, status, due_date, is_active, created_at, updated_at, deleted_at)
          VALUES (%s, %s, %s, %s, %s, %s, %s::"TaskStatus", %s, %s, %s, %s, %s)
          ''',
          rows,
        )
        total_tasks += len(rows)
    conn.commit()

  print(f'[bck-ns] Seed completada: 3 tenants (ES, VE, US) y {total_tasks} tareas en tsk_task.')


if __name__ == '__main__':
  main()
