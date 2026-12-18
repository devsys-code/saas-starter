import argparse
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import random
import uuid

from sqlalchemy import delete, select

from cnf.db import SessionLocal
from mod.fin.cur.models import Currency
from mod.fin.rat.models import ExchangeRate
from mod.sub.pay.models import Payment
from mod.sub.sub.models import Subscription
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


def _ensure_currencies_and_rates(db, now: datetime) -> dict[str, uuid.UUID]:
  currency_ids: dict[str, uuid.UUID] = {}
  for code, name, symbol, decimals, is_base, allows_sub in CURRENCIES:
    cur = db.scalar(select(Currency).where(Currency.code == code))
    if cur is None:
      cur = Currency(
        code=code,
        name=name,
        symbol=symbol,
        decimals=decimals,
        is_base=is_base,
        allows_subscription=allows_sub,
      )
      db.add(cur)
      db.flush()
    currency_ids[code] = cur.id

  for from_code, to_code, rate, source in RATES:
    db.add(
      ExchangeRate(
        from_currency_id=currency_ids[from_code],
        to_currency_id=currency_ids[to_code],
        rate=rate,
        effective_at=now,
        source=source,
      )
    )
  db.flush()
  return currency_ids


def _ensure_tenants_and_billing(db, now: datetime, currency_ids: dict[str, uuid.UUID]) -> list[tuple[uuid.UUID, list[uuid.UUID]]]:
  seeded: list[tuple[uuid.UUID, list[uuid.UUID]]] = []
  pwd_hash = hash_password('Demo123!')

  for spec in TENANT_SPECS:
    tenant = db.scalar(select(Tenant).where(Tenant.slug == spec['slug']))
    if tenant is None:
      tenant = Tenant(
        name=spec['name'],
        slug=spec['slug'],
        country_code=spec['country_code'],
        reference_currency_id=currency_ids[spec['ref_cur']],
        currency_id=currency_ids[spec['local_cur']],
      )
      db.add(tenant)
      db.flush()

    if db.scalar(select(Subscription).where(Subscription.tenant_id == tenant.id)) is None:
      ref_cur_id = currency_ids[spec['ref_cur']]
      sub = Subscription(
        tenant_id=tenant.id,
        currency_id=ref_cur_id,
        plan_name=spec['plan_name'],
        amount=spec['sub_amount'],
        status=spec['sub_status'],
        start_date=now - timedelta(days=10),
        end_date=now + timedelta(days=20),
      )
      db.add(sub)
      db.flush()
      db.add(
        Payment(
          subscription_id=sub.id,
          currency_id=ref_cur_id,
          amount=spec['sub_amount'],
          exchange_rate=spec['pay_rate'],
          base_amount=spec['pay_base'],
          status='green',
          paid_at=now - timedelta(days=10),
        )
      )

    assignable: list[uuid.UUID] = []
    for email, role, first_name, last_name in spec['users']:
      user = db.scalar(select(User).where(User.tenant_id == tenant.id, User.email == email))
      if user is None:
        user = User(tenant_id=tenant.id, email=email, password=pwd_hash, role=role)
        db.add(user)
        db.flush()
        db.add(Person(user_id=user.id, first_name=first_name, last_name=last_name))
      if role in ('admin', 'member'):
        assignable.append(user.id)

    seeded.append((tenant.id, assignable))
  return seeded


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
        price=Decimal(f'{((idx * 7) % 200) + 10}.00'),
        status=STATUSES[idx % len(STATUSES)],
        due_date=None if idx % 5 == 0 else now + timedelta(days=(idx % 30) + 1),
        is_active=is_active,
        created_at=created,
        updated_at=deleted_at or created,
        deleted_at=deleted_at,
      )
    )
  return rows


def main() -> None:
  parser = argparse.ArgumentParser(description='Seed multi-país (ES, VE, US) para bck-fa')
  parser.add_argument('--count', type=int, default=100, help='Cantidad de tareas por tenant')
  parser.add_argument('--clear', action='store_true', help='Vacía tablas en orden FK-seguro antes de insertar')
  args = parser.parse_args()

  now = datetime.now(timezone.utc)
  total_tasks = 0
  with SessionLocal() as db:
    if args.clear:
      db.execute(delete(Payment))
      db.execute(delete(Subscription))
      db.execute(delete(Task))
      db.execute(delete(Person))
      db.execute(delete(User))
      db.execute(delete(Tenant))
      db.execute(delete(ExchangeRate))
      db.execute(delete(Currency))
      db.flush()

    currency_ids = _ensure_currencies_and_rates(db, now)
    tenants = _ensure_tenants_and_billing(db, now, currency_ids)
    for tenant_id, user_ids in tenants:
      tasks = build_tasks(args.count, tenant_id, user_ids)
      for start in range(0, len(tasks), 500):
        db.bulk_save_objects(tasks[start : start + 500])
      total_tasks += len(tasks)
    db.commit()

  print(f'[bck-fa] Seed completada: 3 tenants (ES, VE, US) y {total_tasks} tareas en tsk_task.')


if __name__ == '__main__':
  main()
