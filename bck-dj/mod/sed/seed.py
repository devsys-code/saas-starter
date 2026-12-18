import argparse
from datetime import datetime, timedelta, timezone
from decimal import Decimal
import os
import random
import sys
import uuid

if __name__ == '__main__':
  os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'cnf.settings')
  import django
  django.setup()

from django.db import transaction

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


def ensure_currencies_and_rates(now: datetime) -> dict[str, Currency]:
  currencies: dict[str, Currency] = {}
  for code, name, symbol, decimals, is_base, allows_sub in CURRENCIES:
    cur, _ = Currency.objects.get_or_create(
      code=code,
      defaults={
        'name': name,
        'symbol': symbol,
        'decimals': decimals,
        'is_base': is_base,
        'allows_subscription': allows_sub,
      },
    )
    currencies[code] = cur

  for from_code, to_code, rate, source in RATES:
    ExchangeRate.objects.create(
      from_currency=currencies[from_code],
      to_currency=currencies[to_code],
      rate=rate,
      effective_at=now,
      source=source,
    )
  return currencies


def ensure_tenants_and_billing(now: datetime, currencies: dict[str, Currency]) -> list[tuple[Tenant, list[User]]]:
  seeded: list[tuple[Tenant, list[User]]] = []
  pwd_hash = hash_password('Demo123!')

  for spec in TENANT_SPECS:
    tenant, _ = Tenant.objects.get_or_create(
      slug=spec['slug'],
      defaults={
        'name': spec['name'],
        'country_code': spec['country_code'],
        'reference_currency': currencies[spec['ref_cur']],
        'currency': currencies[spec['local_cur']],
      },
    )

    if not Subscription.objects.filter(tenant=tenant).exists():
      ref_cur = currencies[spec['ref_cur']]
      sub = Subscription.objects.create(
        tenant=tenant,
        currency=ref_cur,
        plan_name=spec['plan_name'],
        amount=spec['sub_amount'],
        status=spec['sub_status'],
        start_date=now - timedelta(days=10),
        end_date=now + timedelta(days=20),
      )
      Payment.objects.create(
        subscription=sub,
        currency=ref_cur,
        amount=spec['sub_amount'],
        exchange_rate=spec['pay_rate'],
        base_amount=spec['pay_base'],
        status='green',
        paid_at=now - timedelta(days=10),
      )

    assignable: list[User] = []
    for email, role, first_name, last_name in spec['users']:
      user, created = User.objects.get_or_create(
        tenant=tenant,
        email=email,
        defaults={'password': pwd_hash, 'role': role},
      )
      if created or not hasattr(user, 'person'):
        Person.objects.get_or_create(user=user, defaults={'first_name': first_name, 'last_name': last_name})
      if role in ('admin', 'member'):
        assignable.append(user)

    seeded.append((tenant, assignable))
  return seeded


def build_tasks(count: int, tenant: Tenant, assignees: list[User]) -> list[Task]:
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
        tenant=tenant,
        user=assignees[idx % len(assignees)] if assignees and idx % 4 != 0 else None,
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
  parser = argparse.ArgumentParser(description='Seed multi-país (ES, VE, US) para bck-dj')
  parser.add_argument('--count', type=int, default=100, help='Cantidad de tareas por tenant')
  parser.add_argument('--clear', action='store_true', help='Vacía datos existentes en orden FK-seguro antes de insertar')
  args = parser.parse_args()

  now = datetime.now(timezone.utc)
  total_tasks = 0
  with transaction.atomic():
    if args.clear:
      Payment.objects.all().delete()
      Subscription.objects.all().delete()
      Task.objects.all().delete()
      Person.objects.all().delete()
      User.objects.all().delete()
      Tenant.objects.all().delete()
      ExchangeRate.objects.all().delete()
      Currency.objects.all().delete()
    currencies = ensure_currencies_and_rates(now)
    tenants = ensure_tenants_and_billing(now, currencies)
    for tenant, assignees in tenants:
      tasks = build_tasks(args.count, tenant, assignees)
      Task.objects.bulk_create(tasks, batch_size=500)
      total_tasks += len(tasks)

  print(f'[bck-dj] Seed completada: 3 tenants (ES, VE, US) y {total_tasks} tareas en tsk_task.')


if __name__ == '__main__':
  sys.exit(main())
