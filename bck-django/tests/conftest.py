from types import SimpleNamespace

import pytest
from django.contrib.auth.hashers import make_password
from django.core.cache import cache
from django.utils import timezone
from rest_framework.test import APIClient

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
    password = make_password('pass123*')
    tenant_a = Tenant.objects.create(name='Tenant A', slug='tenant-a')
    tenant_b = Tenant.objects.create(name='Tenant B', slug='tenant-b')
    now = timezone.now()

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
        'super': make_user(tenant_a, 'super@a.test', 'tenant'),
        'admin_a': make_user(tenant_a, 'admin@a.test', 'admin'),
        'member_a': make_user(tenant_a, 'member@a.test', 'member'),
        'viewer_a': make_user(tenant_a, 'viewer@a.test', 'viewer'),
        'admin_b': make_user(tenant_b, 'admin@b.test', 'admin'),
        'member_b': make_user(tenant_b, 'member@b.test', 'member'),
    }
    people = {}
    for key, user in users.items():
        people[key] = Person.objects.create(user=user, first_name=key, last_name='Demo', phone='+100')

    sub_a = Subscription.objects.create(tenant=tenant_a, plan_name='pro', status='green', start_date=now)
    sub_b = Subscription.objects.create(tenant=tenant_b, plan_name='basic', status='green', start_date=now)
    pay_a = Payment.objects.create(subscription=sub_a, amount='10.00', currency='USD', status='yellow')
    pay_b = Payment.objects.create(subscription=sub_b, amount='20.00', currency='EUR', status='yellow')
    task_a = Task.objects.create(tenant=tenant_a, user=users['member_a'], title='Alpha', status='yellow')
    task_b = Task.objects.create(tenant=tenant_b, user=users['member_b'], title='Beta', status='green')

    return SimpleNamespace(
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
        password='pass123*',
    )


def auth(api, user):
    api.force_authenticate(user=user)
    return api
