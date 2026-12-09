from types import SimpleNamespace

import pytest
from django.contrib.auth.hashers import make_password
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APIClient

from apps.fin.cur.models import Currency
from apps.fin.fxr.models import ExchangeRate
from apps.tnt.pay.models import Payment
from apps.tnt.sub.models import Subscription
from apps.tnt.tnt.models import Tenant
from apps.tsk.tsk.models import Task
from apps.usr.per.models import Person
from apps.usr.usr.models import User


@pytest.fixture(autouse=True)
def _clear_cache():
    cache.clear()
    yield
    cache.clear()


@pytest.fixture
def api():
    client = APIClient()
    return client


@pytest.fixture
def world(db):
    password = make_password("pass123*")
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
    tenant_a = Tenant.objects.create(
        name="Tenant A",
        slug="tenant-a",
        country_code="US",
        reference_currency=usd,
        currency=usd,
    )
    tenant_b = Tenant.objects.create(
        name="Tenant B",
        slug="tenant-b",
        country_code="VE",
        reference_currency=usd,
        currency=ves,
    )
    now = timezone.now()
    fx_usd_ves = ExchangeRate.objects.create(
        from_currency=usd,
        to_currency=ves,
        rate="50.000000",
        effective_at=now - timezone.timedelta(days=2),
        source="BCV",
    )
    fx_eur_usd = ExchangeRate.objects.create(
        from_currency=eur,
        to_currency=usd,
        rate="1.080000",
        effective_at=now - timezone.timedelta(days=1),
        source="Stripe",
    )

    def make_user(tenant, email, role):
        return User.objects.create(
            tenant=tenant,
            email=email,
            password=password,
            role=role,
            created_at=now,
            updated_at=now,
        )

    users = {
        "super": make_user(tenant_a, "super@a.test", "tenant"),
        "admin_a": make_user(tenant_a, "admin@a.test", "admin"),
        "member_a": make_user(tenant_a, "member@a.test", "member"),
        "viewer_a": make_user(tenant_a, "viewer@a.test", "viewer"),
        "admin_b": make_user(tenant_b, "admin@b.test", "admin"),
        "member_b": make_user(tenant_b, "member@b.test", "member"),
    }
    people = {}
    for key, user in users.items():
        people[key] = Person.objects.create(user=user, first_name=key, last_name="Demo", phone="+100")

    sub_a = Subscription.objects.create(
        tenant=tenant_a, currency=usd, plan_name="pro", amount="49.99", status="green", start_date=now
    )
    sub_b = Subscription.objects.create(
        tenant=tenant_b, currency=usd, plan_name="basic", amount="19.99", status="green", start_date=now
    )
    pay_a = Payment.objects.create(
        subscription=sub_a, currency=usd, amount="10.00", exchange_rate="1.000000", base_amount="10.00", status="yellow"
    )
    pay_b = Payment.objects.create(
        subscription=sub_b, currency=eur, amount="20.00", exchange_rate="1.080000", base_amount="21.60", status="yellow"
    )
    task_a = Task.objects.create(tenant=tenant_a, user=users["member_a"], title="Alpha", status="yellow")
    task_b = Task.objects.create(tenant=tenant_b, user=users["member_b"], title="Beta", status="green")

    return SimpleNamespace(
        usd=usd,
        eur=eur,
        ves=ves,
        fx_usd_ves=fx_usd_ves,
        fx_eur_usd=fx_eur_usd,
        tenant_a=tenant_a,
        tenant_b=tenant_b,
        users=users,
        people=people,
        sub_a=sub_a,
        sub_b=sub_b,
        pay_a=pay_a,
        pay_b=pay_b,
        task_a=task_a,
        task_b=task_b,
        password="pass123*",
    )


def auth(api, user):
    api.force_authenticate(user=user)
    return api
