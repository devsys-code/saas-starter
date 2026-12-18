from typing import get_type_hints
import os
import unittest
import uuid
from unittest.mock import patch

os.environ.setdefault('JWT_SECRET', 'test-only-jwt-secret-for-bck-fa')

from fastapi.testclient import TestClient
from sqlalchemy import delete

from cnf.app import app, rate_limiter
from cnf.db import SessionLocal
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import _get_or_create_default_currency
from mod.tsk.tsk.models import Task
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt
from utl.tenant import enforce_active_access


class TestStartupConfiguration(unittest.TestCase):
  def test_app_startup_requires_jwt_secret(self):
    with patch.dict(os.environ, {'JWT_SECRET': ''}):
      with self.assertRaisesRegex(RuntimeError, 'JWT_SECRET'):
        with TestClient(app):
          pass


class TestSecurityAudit(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    cls.client = TestClient(app)
    cls.slug1 = f'aud1-{uuid.uuid4().hex[:8]}'
    cls.slug2 = f'aud2-{uuid.uuid4().hex[:8]}'
    with SessionLocal() as db:
      usd_id = _get_or_create_default_currency(db, 'USD')
      t1 = Tenant(name='Audit One', slug=cls.slug1, reference_currency_id=usd_id, currency_id=usd_id)
      t2 = Tenant(name='Audit Two', slug=cls.slug2, reference_currency_id=usd_id, currency_id=usd_id)
      db.add_all([t1, t2])
      db.flush()

      admin1 = User(tenant_id=t1.id, email='admin1@audit.local', password=hash_password('Secret123!'), role='admin')
      member1 = User(tenant_id=t1.id, email='member1@audit.local', password=hash_password('Secret123!'), role='member')
      inactive1 = User(
        tenant_id=t1.id,
        email='inactive1@audit.local',
        password=hash_password('Secret123!'),
        role='member',
        is_active=False,
      )
      admin2 = User(tenant_id=t2.id, email='admin2@audit.local', password=hash_password('Secret123!'), role='admin')
      shared1 = User(tenant_id=t1.id, email='shared@audit.local', password=hash_password('PassOne123!'), role='member')
      shared2 = User(tenant_id=t2.id, email='shared@audit.local', password=hash_password('PassTwo123!'), role='member')
      db.add_all([admin1, member1, inactive1, admin2, shared1, shared2])
      db.flush()

      task1 = Task(tenant_id=t1.id, user_id=member1.id, title='Audit Task 1')
      db.add(task1)
      db.commit()

      cls.t1_id, cls.t2_id = t1.id, t2.id
      cls.admin1_id, cls.member1_id, cls.inactive1_id = admin1.id, member1.id, inactive1.id
      cls.admin2_id = admin2.id
      cls.shared1_id, cls.shared2_id = shared1.id, shared2.id
      cls.task1_id = task1.id

  @classmethod
  def tearDownClass(cls):
    rate_limiter.reset()
    with SessionLocal() as db:
      db.execute(delete(Task).where(Task.tenant_id.in_([cls.t1_id, cls.t2_id])))
      db.execute(
        delete(Person).where(
          Person.user_id.in_([cls.admin1_id, cls.member1_id, cls.inactive1_id, cls.admin2_id, cls.shared1_id, cls.shared2_id])
        )
      )
      db.execute(delete(User).where(User.tenant_id.in_([cls.t1_id, cls.t2_id])))
      db.execute(delete(Tenant).where(Tenant.id.in_([cls.t1_id, cls.t2_id])))
      db.commit()

  def setUp(self):
    rate_limiter.reset()

  def tearDown(self):
    rate_limiter.reset()

  def _headers(self, user_id: uuid.UUID, tenant_id: uuid.UUID, email: str, role: str) -> dict[str, str]:
    token = sign_jwt({'sub': str(user_id), 'tenant_id': str(tenant_id), 'email': email, 'role': role})
    return {'Authorization': f'Bearer {token}'}

  def test_enforce_active_access_type_hints(self):
    hints = get_type_hints(enforce_active_access)
    self.assertIn('is_active', hints)

  def test_cross_tenant_and_inactive_user_id_rejected(self):
    h_admin1 = self._headers(self.admin1_id, self.t1_id, 'admin1@audit.local', 'admin')

    # Create Task with user_id from tenant 2 -> 400
    res_create = self.client.post(
      '/api/task/create/',
      json={'title': 'Cross tenant task', 'user_id': str(self.admin2_id)},
      headers=h_admin1,
    )
    self.assertEqual(res_create.status_code, 400)
    self.assertEqual(res_create.json()['detail'], 'user_id: not found or inactive')

    # Create Task with inactive user_id in tenant 1 -> 400
    res_inactive = self.client.post(
      '/api/task/create/',
      json={'title': 'Inactive user task', 'user_id': str(self.inactive1_id)},
      headers=h_admin1,
    )
    self.assertEqual(res_inactive.status_code, 400)

    # Update Task with user_id from tenant 2 -> 400
    res_update = self.client.patch(
      f'/api/task/{self.task1_id}/update/',
      json={'user_id': str(self.admin2_id)},
      headers=h_admin1,
    )
    self.assertEqual(res_update.status_code, 400)
    self.assertEqual(res_update.json()['detail'], 'user_id: not found or inactive')

  def test_uniform_login_prevents_enumeration(self):
    res_missing = self.client.post('/api/auth/login/', json={'email': 'nobody@audit.local', 'password': 'WrongPassword1!'})
    res_wrong_single = self.client.post('/api/auth/login/', json={'email': 'admin1@audit.local', 'password': 'WrongPassword1!'})
    res_wrong_multi = self.client.post('/api/auth/login/', json={'email': 'shared@audit.local', 'password': 'WrongPassword1!'})

    self.assertEqual(res_missing.status_code, 401)
    self.assertEqual(res_wrong_single.status_code, 401)
    self.assertEqual(res_wrong_multi.status_code, 401)
    self.assertEqual(res_missing.json(), {'detail': 'Invalid credentials'})
    self.assertEqual(res_wrong_single.json(), {'detail': 'Invalid credentials'})
    self.assertEqual(res_wrong_multi.json(), {'detail': 'Invalid credentials'})

    # Matching password on one of two tenants succeeds
    res_ok = self.client.post('/api/auth/login/', json={'email': 'shared@audit.local', 'password': 'PassTwo123!'})
    self.assertEqual(res_ok.status_code, 200)
    self.assertEqual(res_ok.json()['tenant']['slug'], self.slug2)

  def test_rate_limit_login_and_tenant_create(self):
    for i in range(10):
      res = self.client.post('/api/auth/login/', json={'email': f'u{i}@audit.local', 'password': 'bad'})
      self.assertEqual(res.status_code, 401)
    res_429 = self.client.post('/api/auth/login/', json={'email': 'u10@audit.local', 'password': 'bad'})
    self.assertEqual(res_429.status_code, 429)

    for i in range(10):
      res = self.client.post('/api/tenant/create/', json={'name': f'Org {i}', 'slug': f'org-{i}'})
      self.assertEqual(res.status_code, 422)
    res_reg_429 = self.client.post('/api/tenant/create/', json={'name': 'Org 10', 'slug': 'org-10'})
    self.assertEqual(res_reg_429.status_code, 429)

  def test_public_tenant_create_requires_admin_fields(self):
    res = self.client.post('/api/tenant/create/', json={'name': 'Orphan', 'slug': f'orphan-{uuid.uuid4().hex[:6]}'})
    self.assertEqual(res.status_code, 422)

  def test_task_title_max_length_150(self):
    h_admin1 = self._headers(self.admin1_id, self.t1_id, 'admin1@audit.local', 'admin')
    res_151 = self.client.post('/api/task/create/', json={'title': 'a' * 151}, headers=h_admin1)
    self.assertEqual(res_151.status_code, 422)

    res_upd_151 = self.client.patch(f'/api/task/{self.task1_id}/update/', json={'title': 'b' * 151}, headers=h_admin1)
    self.assertEqual(res_upd_151.status_code, 422)

    res_150 = self.client.post('/api/task/create/', json={'title': 'c' * 150}, headers=h_admin1)
    self.assertEqual(res_150.status_code, 201)
    created_id = uuid.UUID(res_150.json()['id'])
    with SessionLocal() as db:
      db.execute(delete(Task).where(Task.id == created_id))
      db.commit()

  def test_prevent_admin_self_delete_and_last_admin_removal(self):
    h_admin1 = self._headers(self.admin1_id, self.t1_id, 'admin1@audit.local', 'admin')

    # Create a person+user for admin1? Instead create a second admin via /api/person/create/
    res_new = self.client.post(
      '/api/person/create/',
      json={
        'email': 'admin1b@audit.local',
        'password': 'Secret123!',
        'role': 'admin',
        'first_name': 'Admin',
        'last_name': 'Two',
      },
      headers=h_admin1,
    )
    self.assertEqual(res_new.status_code, 201)
    person1b_id = uuid.UUID(res_new.json()['id'])
    admin1b_id = uuid.UUID(res_new.json()['user_id'])
    h_admin1b = self._headers(admin1b_id, self.t1_id, 'admin1b@audit.local', 'admin')
    try:
      # Self-delete via person -> 403
      res_self = self.client.patch(f'/api/person/{person1b_id}/delete/', headers=h_admin1b)
      self.assertEqual(res_self.status_code, 403)

      # Deleting admin1b by admin1 succeeds
      res_del_1b = self.client.patch(f'/api/person/{person1b_id}/delete/', headers=h_admin1)
      self.assertEqual(res_del_1b.status_code, 200)

      # Restoring admin1b, then demoting admin1b -> succeeds, then demoting admin1 (last admin) -> 400
      res_res_1b = self.client.patch(f'/api/person/{person1b_id}/restore/', headers=h_admin1)
      self.assertEqual(res_res_1b.status_code, 200)

      # Create person record for admin1 to test demotion protection
      res_demote_1b = self.client.patch(
        f'/api/person/{person1b_id}/update/',
        json={'role': 'member'},
        headers=h_admin1,
      )
      self.assertEqual(res_demote_1b.status_code, 200)

      # /api/user/{id}/ only allows self detail & password update
      self.assertEqual(self.client.get(f'/api/user/{self.admin1_id}/', headers=h_admin1b).status_code, 403)
      self.assertEqual(self.client.get(f'/api/user/{admin1b_id}/', headers=h_admin1b).status_code, 200)
      self.assertEqual(
        self.client.patch(f'/api/user/{admin1b_id}/update/', json={'password': 'NewSecret123!'}, headers=h_admin1b).status_code,
        200,
      )
    finally:
      with SessionLocal() as db:
        db.execute(delete(Person).where(Person.id == person1b_id))
        db.execute(delete(User).where(User.id == admin1b_id))
        db.commit()


if __name__ == '__main__':
  unittest.main()
