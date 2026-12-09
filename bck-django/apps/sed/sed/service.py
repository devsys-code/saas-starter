import os
from datetime import timedelta
from decimal import Decimal

from django.contrib.auth.hashers import make_password
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound

from apps.fin.cur.models import Currency
from apps.fin.fxr.models import ExchangeRate
from apps.tnt.pay.models import Payment
from apps.tnt.sub.models import Subscription
from apps.tnt.tnt.models import Tenant
from apps.tsk.tsk.models import Task
from apps.usr.per.models import Person
from apps.usr.usr.models import User
from apps.uth.uth.models import RefreshTokenFamilyRevoked, RefreshTokenRecord
from apps.utl.exceptions import Conflict

TENANT_COUNT = 3
USERS_PER_TENANT = 100
TASKS_PER_TENANT = 1000
DEFAULT_PASSWORD = "pass123*"
STATUSES = ("yellow", "green", "red")


def assert_enabled() -> None:
    if os.environ.get("ENABLE_SEED") != "true":
        raise NotFound()


def seed() -> dict:
    assert_enabled()
    if Tenant.objects.exists():
        raise Conflict("Database already has data. Call POST /reset first.")

    password_hash = make_password(DEFAULT_PASSWORD)
    now = timezone.now()
    two_days_ago = now - timedelta(days=2)
    sample_emails: list[str] = []

    with transaction.atomic():
        usd = Currency.objects.create(
            code="USD",
            name="US Dollar",
            symbol="$",
            decimals=2,
            is_base=True,
            allows_subscription=True,
        )
        eur = Currency.objects.create(
            code="EUR",
            name="Euro",
            symbol="€",
            decimals=2,
            is_base=False,
            allows_subscription=True,
        )
        ves = Currency.objects.create(
            code="VES",
            name="Bolívar",
            symbol="Bs.",
            decimals=2,
            is_base=False,
            allows_subscription=False,
        )
        ExchangeRate.objects.bulk_create(
            [
                ExchangeRate(
                    from_currency=usd,
                    to_currency=ves,
                    rate=Decimal("50.000000"),
                    effective_at=two_days_ago,
                    source="BCV",
                    created_at=now,
                    updated_at=now,
                ),
                ExchangeRate(
                    from_currency=usd,
                    to_currency=ves,
                    rate=Decimal("52.000000"),
                    effective_at=now,
                    source="BCV",
                    created_at=now,
                    updated_at=now,
                ),
                ExchangeRate(
                    from_currency=eur,
                    to_currency=usd,
                    rate=Decimal("1.080000"),
                    effective_at=now,
                    source="Stripe",
                    created_at=now,
                    updated_at=now,
                ),
                ExchangeRate(
                    from_currency=eur,
                    to_currency=ves,
                    rate=Decimal("56.160000"),
                    effective_at=now,
                    source="BCV",
                    created_at=now,
                    updated_at=now,
                ),
            ]
        )

        tenant_profiles = (
            ("US", usd, usd, Decimal("1.000000")),
            ("VE", usd, ves, Decimal("1.000000")),
            ("ES", eur, eur, Decimal("1.080000")),
        )

        for tenant_no in range(1, TENANT_COUNT + 1):
            country_code, ref_cur, op_cur, pay_rate = tenant_profiles[tenant_no - 1]
            tenant = Tenant.objects.create(
                name=f"Tenant {tenant_no}",
                slug=f"tenant-{tenant_no}",
                country_code=country_code,
                reference_currency=ref_cur,
                currency=op_cur,
            )
            plan_amount = Decimal("49.99") if tenant_no == 1 else Decimal("19.99")
            subscription = Subscription.objects.create(
                tenant=tenant,
                currency=ref_cur,
                plan_name="pro" if tenant_no == 1 else "basic",
                amount=plan_amount,
                status="green",
                start_date=now,
            )
            Payment.objects.create(
                subscription=subscription,
                currency=ref_cur,
                amount=plan_amount,
                exchange_rate=pay_rate,
                base_amount=(plan_amount * pay_rate).quantize(Decimal("0.01")),
                status="green",
                paid_at=now,
            )
            pending: list[User] = []
            for index in range(1, USERS_PER_TENANT + 1):
                if tenant_no == 1 and index == 1:
                    role = "tenant"
                elif index == 1:
                    role = "admin"
                elif index <= 80:
                    role = "member"
                else:
                    role = "viewer"
                email = f"user{index}@tenant{tenant_no}.com"
                if index <= 2:
                    sample_emails.append(f"{email} ({role})")
                pending.append(
                    User(
                        tenant=tenant,
                        email=email,
                        password=password_hash,
                        role=role,
                        created_at=now,
                        updated_at=now,
                    )
                )
            created = User.objects.bulk_create(pending)
            Person.objects.bulk_create(
                [
                    Person(
                        user=user,
                        first_name=f"Nombre{index}",
                        last_name=f"Apellido{tenant_no}",
                        phone=f"+591 7000{index:04d}",
                        created_at=now,
                        updated_at=now,
                    )
                    for index, user in enumerate(created, start=1)
                ]
            )
            Task.objects.bulk_create(
                [
                    Task(
                        tenant=tenant,
                        user=created[offset % len(created)],
                        title=f"Tarea {offset + 1} - Tenant {tenant_no}",
                        description=f"Descripción de prueba para la tarea {offset + 1}",
                        price=Decimal(f"{((offset % 10) + 1) * 10}.00"),
                        status=STATUSES[offset % 3],
                        due_date=now + timedelta(days=offset % 30),
                        created_at=now,
                        updated_at=now,
                    )
                    for offset in range(TASKS_PER_TENANT)
                ]
            )

    return {
        "tenants": TENANT_COUNT,
        "subscriptions": TENANT_COUNT,
        "payments": TENANT_COUNT,
        "users": TENANT_COUNT * USERS_PER_TENANT,
        "people": TENANT_COUNT * USERS_PER_TENANT,
        "tasks": TENANT_COUNT * TASKS_PER_TENANT,
        "credentials": {"password": DEFAULT_PASSWORD, "sampleEmails": sample_emails},
    }


def reset() -> dict:
    assert_enabled()
    with transaction.atomic():
        RefreshTokenFamilyRevoked.objects.all().delete()
        RefreshTokenRecord.objects.all().delete()
        Task.objects.all().delete()
        Person.objects.all().delete()
        User.objects.all().delete()
        Payment.objects.all().delete()
        Subscription.objects.all().delete()
        Tenant.objects.all().delete()
        ExchangeRate.objects.all().delete()
        Currency.objects.all().delete()
    return {"message": "Database reset completed"}
