from datetime import timedelta
from uuid import UUID

import pytest
from django.utils import timezone

from apps.tnt.tnt.models import Tenant
from apps.tsk.tsk.models import Task
from tests.conftest import auth

pytestmark = pytest.mark.django_db

SCOPED = ("task", "user", "person")
PLATFORM = ("tenant", "subscription", "payment")
ACTIONS = (
    ("get", "list", None),
    ("get", "detail", None),
    ("post", "create", None),
    ("patch", "update", None),
    ("delete", "delete", None),
    ("patch", "restore", None),
)


def _id_for(world, entity, side):
    if entity == "task":
        return world.task_a.id if side == "a" else world.task_b.id
    if entity == "user":
        return world.users["member_a"].id if side == "a" else world.users["member_b"].id
    if entity == "person":
        return world.people["member_a"].id if side == "a" else world.people["member_b"].id
    if entity == "tenant":
        return world.tenant_a.id if side == "a" else world.tenant_b.id
    if entity == "subscription":
        return world.sub_a.id if side == "a" else world.sub_b.id
    return world.pay_a.id if side == "a" else world.pay_b.id


def _hit(api, method, entity, action, raw_id):
    if action == "list":
        return getattr(api, method)(f"/{entity}", {"id": str(raw_id)})
    if action == "detail":
        return getattr(api, method)(f"/{entity}/detail/{raw_id}")
    if action == "create":
        return getattr(api, method)(f"/{entity}/create", _create_body(entity, raw_id), format="json")
    if action == "update":
        return getattr(api, method)(f"/{entity}/update/{raw_id}", _update_body(entity), format="json")
    if action == "delete":
        return getattr(api, method)(f"/{entity}/delete/{raw_id}")
    return getattr(api, method)(f"/{entity}/restore/{raw_id}", {}, format="json")


def _create_body(entity, foreign_id):
    if entity == "task":
        return {"title": "intrusion", "user_id": str(foreign_id), "tenant_id": str(foreign_id)}
    if entity == "user":
        return {"email": "new@a.test", "password": "pass123*", "tenant_id": str(foreign_id), "role": "member"}
    if entity == "person":
        return {
            "first_name": "X",
            "last_name": "Y",
            "email": "new-person@a.test",
            "password": "pass123*",
            "tenant_id": str(foreign_id),
        }
    if entity == "tenant":
        return {"name": "Nope", "slug": "nope-tenant"}
    if entity == "subscription":
        return {"tenant_id": str(foreign_id), "plan_name": "hack"}
    return {"subscription_id": str(foreign_id), "amount": "1.00"}


def _update_body(entity):
    if entity == "task":
        return {"title": "changed"}
    if entity == "user":
        return {"email": "changed@a.test"}
    if entity == "person":
        return {"first_name": "changed"}
    if entity == "tenant":
        return {"name": "changed"}
    if entity == "subscription":
        return {"plan_name": "changed"}
    return {"currency": "GBP"}


@pytest.mark.parametrize("entity", SCOPED)
@pytest.mark.parametrize("method,action,_", ACTIONS)
def test_tenant_a_cannot_touch_tenant_b(api, world, entity, method, action, _):
    auth(api, world.users["admin_a"])
    foreign = _id_for(world, entity, "b")
    response = _hit(api, method, entity, action, foreign)
    if action == "list" and entity == "user":
        assert response.status_code == 404
    elif action == "list":
        assert response.status_code == 200
        ids = {row["id"] for row in response.data["results"]}
        assert str(foreign) not in ids
    elif action in ("create", "delete", "restore") and entity == "user":
        assert response.status_code == 404
    elif action == "create" and entity == "task":
        assert response.status_code == 400
        assert response.data["errorCode"] == "bad_request"
    elif action == "create" and entity == "person":
        # El admin puede crear en SU tenant; el tenant_id ajeno se ignora.
        assert response.status_code == 201
        assert response.data["tenant_id"] == str(world.tenant_a.id)
    else:
        assert response.status_code == 404
        assert response.data["statusCode"] == 404
        assert response.data["errorCode"] == "not_found"


@pytest.mark.parametrize("entity", PLATFORM)
@pytest.mark.parametrize("method,action,_", ACTIONS)
def test_admin_cannot_use_platform_routes(api, world, entity, method, action, _):
    auth(api, world.users["admin_a"])
    response = _hit(api, method, entity, action, _id_for(world, entity, "b"))
    assert response.status_code == 403
    assert response.data["errorCode"] == "forbidden"
    assert "statusCode" in response.data
    assert "path" in response.data
    assert "timestamp" in response.data


def test_default_order_is_created_at_desc_then_id_desc(api, world):
    auth(api, world.users["admin_a"])
    older = timezone.now() - timedelta(days=2)
    newer = timezone.now() - timedelta(days=1)
    low = UUID("00000000-0000-4000-8000-000000000001")
    mid = UUID("00000000-0000-4000-8000-00000000000a")
    high = UUID("00000000-0000-4000-8000-00000000000b")
    Task.objects.create(id=low, tenant=world.tenant_a, title="old", created_at=older, updated_at=older)
    Task.objects.create(id=mid, tenant=world.tenant_a, title="new-mid", created_at=newer, updated_at=newer)
    Task.objects.create(id=high, tenant=world.tenant_a, title="new-high", created_at=newer, updated_at=newer)
    response = api.get("/task", {"size": 10})
    assert response.status_code == 200
    ids = [row["id"] for row in response.data["results"] if row["id"] in {str(low), str(mid), str(high)}]
    assert ids == [str(high), str(mid), str(low)]

    titled = api.get("/task", {"order_by": "title", "order_dir": "asc", "size": 50})
    titles = [row["title"] for row in titled.data["results"]]
    assert titles == sorted(titles)


def test_filters_pagination_and_unknown_params(api, world):
    auth(api, world.users["member_a"])
    found = api.get("/task", {"title_contains": "alp", "page": 1, "size": 1})
    assert found.status_code == 200
    assert found.data["count"] >= 1
    assert found.data["results"][0]["title"] == "Alpha"
    assert found.data["page"] == 1
    assert found.data["size"] == 1
    assert set(found.data) >= {"count", "page", "size", "next", "previous", "first", "last", "results"}

    unknown = api.get("/task", {"nope": "1"})
    assert unknown.status_code == 400
    assert unknown.data["errorCode"] == "bad_request"
    assert isinstance(unknown.data["message"], list)


@pytest.mark.parametrize(
    "role,entity,action,expected",
    [
        ("viewer_a", "task", "list", 200),
        ("viewer_a", "task", "create", 403),
        ("viewer_a", "task", "update", 403),
        ("viewer_a", "task", "delete", 403),
        ("member_a", "task", "create", 201),
        ("member_a", "task", "delete", 403),
        ("admin_a", "task", "delete", 204),
        ("admin_a", "person", "create", 201),
        ("member_a", "person", "create", 403),
        ("viewer_a", "person", "list", 200),
        ("admin_a", "user", "update", 403),
        ("admin_a", "tenant", "list", 403),
        ("super", "tenant", "list", 200),
        ("super", "payment", "list", 200),
    ],
)
def test_role_matrix(api, world, role, entity, action, expected):
    auth(api, world.users[role])
    target = _id_for(world, entity, "a")
    if action == "create" and entity == "task":
        body = {"title": f"from-{role}"}
        response = api.post("/task/create", body, format="json")
    elif action == "create" and entity == "person":
        response = api.post(
            "/person/create",
            {
                "first_name": "Ana",
                "last_name": "Demo",
                "email": f"{role}-person@a.test",
                "password": "pass123*",
            },
            format="json",
        )
    elif action == "delete":
        response = api.delete(f"/{entity}/delete/{target}")
    elif action == "update":
        body = {"email": "upd@a.test"} if entity == "user" else {"title": "x"}
        response = api.patch(f"/{entity}/update/{target}", body, format="json")
    else:
        response = api.get(f"/{entity}")
    assert response.status_code == expected


def test_user_update_only_self_allowed(api, world):
    auth(api, world.users["member_a"])
    own = api.patch(
        f"/user/update/{world.users['member_a'].id}",
        {"password": "NewPassword123*"},
        format="json",
    )
    assert own.status_code == 200
    other = api.patch(
        f"/user/update/{world.users['admin_a'].id}",
        {"password": "HackPassword123*"},
        format="json",
    )
    assert other.status_code == 403


def test_superadmin_hidden_from_admin_and_role_escalation(api, world):
    auth(api, world.users["admin_a"])
    hidden = api.get(f"/user/detail/{world.users['super'].id}")
    assert hidden.status_code == 404
    listing = api.get("/person")
    assert str(world.users["super"].id) not in {row["user_id"] for row in listing.data["results"]}
    escalate = api.post(
        "/person/create",
        {
            "first_name": "Root",
            "last_name": "Hack",
            "email": "root@a.test",
            "password": "pass123*",
            "role": "tenant",
        },
        format="json",
    )
    assert escalate.status_code == 403


def test_duplicate_email_is_409(api, world):
    auth(api, world.users["admin_a"])
    response = api.post(
        "/person/create",
        {
            "first_name": "Dup",
            "last_name": "Email",
            "email": "admin@a.test",
            "password": "pass123*",
        },
        format="json",
    )
    assert response.status_code == 409
    assert response.data["errorCode"] == "conflict"


def test_unauthenticated_is_401(api):
    response = api.get("/task")
    assert response.status_code == 401
    assert response.data["errorCode"] == "unauthorized"


def test_suspended_tenant_cannot_login(api, world):
    Tenant.objects.filter(id=world.tenant_b.id).update(is_active=False, deleted_at=timezone.now())
    bad = api.post("/auth/login", {"email": "admin@b.test", "password": world.password}, format="json")
    unknown = api.post("/auth/login", {"email": "nobody@b.test", "password": world.password}, format="json")
    assert bad.status_code == unknown.status_code == 401
    assert bad.data["message"] == unknown.data["message"] == "Invalid email or password"


def test_password_length_cap(api, world):
    auth(api, world.users["admin_a"])
    response = api.post(
        "/person/create",
        {
            "first_name": "Long",
            "last_name": "Pass",
            "email": "long@a.test",
            "password": "x" * 129,
        },
        format="json",
    )
    assert response.status_code == 400
    login = api.post("/auth/login", {"email": "admin@a.test", "password": "y" * 129}, format="json")
    assert login.status_code == 400


def test_real_login_refresh_replay_and_me(api, world):
    login = api.post("/auth/login", {"email": "admin@a.test", "password": world.password}, format="json")
    assert login.status_code == 200
    assert set(login.data) == {"accessToken", "refreshToken", "expiresIn"}
    api.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['accessToken']}")
    me = api.get("/auth/me")
    assert me.status_code == 200
    assert me.data["email"] == "admin@a.test"
    assert "password" not in me.data

    first = login.data["refreshToken"]
    refreshed = api.post("/auth/refresh", {"refresh_token": first}, format="json")
    assert refreshed.status_code == 200
    replay = api.post("/auth/refresh", {"refresh_token": first}, format="json")
    assert replay.status_code == 401
    chained = api.post("/auth/refresh", {"refresh_token": refreshed.data["refreshToken"]}, format="json")
    assert chained.status_code == 401
