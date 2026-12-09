from datetime import timedelta
from decimal import Decimal

import pytest
from django.utils import timezone

from apps.fin.cur.models import Currency
from apps.fin.fxr.models import ExchangeRate
from apps.tnt.pay.models import Payment
from tests.conftest import auth

pytestmark = pytest.mark.django_db


def test_exchange_rate_latest_weekend_fallback(api, world):
    now = timezone.now()
    monday = now + timedelta(days=1)
    ExchangeRate.objects.create(
        from_currency=world.usd,
        to_currency=world.ves,
        rate=Decimal("52.000000"),
        effective_at=monday,
        source="BCV",
    )
    sunday = (now - timedelta(days=1)).isoformat()
    auth(api, world.users["viewer_a"])
    res = api.get("/exchange-rate/latest", {"from": str(world.usd.id), "to": str(world.ves.id), "at": sunday})
    assert res.status_code == 200
    assert Decimal(res.json()["rate"]) == Decimal("50.000000")

    same = api.get("/exchange-rate/latest", {"from": str(world.usd.id), "to": str(world.usd.id)})
    assert same.status_code == 200
    assert Decimal(same.json()["rate"]) == Decimal("1.000000")


def test_reject_non_subscription_currency_in_subscription_and_payment(api, world):
    auth(api, world.users["super"])
    sub_res = api.patch(
        f"/subscription/update/{world.sub_a.id}",
        {"currency_id": str(world.ves.id)},
        format="json",
    )
    assert sub_res.status_code == 400

    pay_res = api.post(
        "/payment/create",
        {
            "subscription_id": str(world.sub_a.id),
            "currency_id": str(world.ves.id),
            "amount": 25.0,
        },
        format="json",
    )
    assert pay_res.status_code == 400


def test_payment_freezes_exchange_rate_and_base_amount(api, world):
    auth(api, world.users["super"])
    res = api.post(
        "/payment/create",
        {
            "subscription_id": str(world.sub_a.id),
            "currency_id": str(world.eur.id),
            "amount": 50.0,
        },
        format="json",
    )
    assert res.status_code == 201
    data = res.json()
    assert Decimal(data["exchange_rate"]) == Decimal("1.080000")
    assert Decimal(data["base_amount"]) == Decimal("54.00")

    ExchangeRate.objects.create(
        from_currency=world.eur,
        to_currency=world.usd,
        rate=Decimal("1.200000"),
        effective_at=timezone.now(),
        source="manual",
    )
    saved = Payment.objects.get(id=data["id"])
    assert saved.exchange_rate == Decimal("1.080000")
    assert saved.base_amount == Decimal("54.00")


def test_currency_base_conflict_and_fx_same_pair_rejected(api, world):
    auth(api, world.users["super"])
    dup_base = api.post(
        "/currency/create",
        {"code": "GBP", "name": "Pound", "symbol": "£", "is_base": True},
        format="json",
    )
    assert dup_base.status_code == 409

    same_pair = api.post(
        "/exchange-rate/create",
        {
            "from_currency_id": str(world.usd.id),
            "to_currency_id": str(world.usd.id),
            "rate": 1.0,
            "effective_at": timezone.now().isoformat(),
        },
        format="json",
    )
    assert same_pair.status_code == 400


def test_currency_and_exchange_rate_policies(api, world):
    for role in ("admin_a", "member_a", "viewer_a"):
        auth(api, world.users[role])
        assert api.get("/currency").status_code == 200
        assert (
            api.post(
                "/currency/create",
                {"code": "COP", "name": "Peso", "symbol": "$"},
                format="json",
            ).status_code
            == 403
        )

    auth(api, world.users["super"])
    created = api.post(
        "/currency/create",
        {"code": "cop", "name": "Colombian Peso", "symbol": "$"},
        format="json",
    )
    assert created.status_code == 201
    assert Currency.objects.get(id=created.json()["id"]).code == "COP"
