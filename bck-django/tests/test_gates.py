from io import StringIO

import pytest
from django.core.management import call_command
from django.db import connection
from django.test.utils import CaptureQueriesContext

from tests.conftest import auth

pytestmark = pytest.mark.django_db


def test_makemigrations_check():
    call_command("makemigrations", "--check", "--dry-run", stdout=StringIO())


def test_spectacular_validate():
    call_command("spectacular", "--validate", "--fail-on-warn", stdout=StringIO())


def test_task_list_query_budget(api, world):
    auth(api, world.users["admin_a"])
    with CaptureQueriesContext(connection) as captured:
        response = api.get("/task")
    assert response.status_code == 200
    assert len(captured) <= 3


def test_seed_hidden_unless_enabled(api, monkeypatch):
    monkeypatch.delenv("ENABLE_SEED", raising=False)
    assert api.post("/seed").status_code == 404
    assert api.post("/reset").status_code == 404


def test_seed_and_reset(api, monkeypatch):
    monkeypatch.setenv("ENABLE_SEED", "true")
    created = api.post("/seed")
    assert created.status_code == 200
    assert created.data["tenants"] == 3
    assert created.data["users"] == 300
    assert created.data["tasks"] == 3000
    assert created.data["credentials"]["password"] == "pass123*"
    blocked = api.post("/seed")
    assert blocked.status_code == 409
    login = api.post(
        "/auth/login",
        {"email": "user1@tenant1.com", "password": "pass123*"},
        format="json",
    )
    assert login.status_code == 200
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['accessToken']}")
    reset = api.post("/reset")
    assert reset.status_code == 200


def test_login_throttle(api):
    last = None
    for _ in range(11):
        last = api.post("/auth/login", {"email": "nobody@test", "password": "pass123*"}, format="json")
    assert last is not None
    assert last.status_code == 429
    assert last.data["errorCode"] == "throttled"
