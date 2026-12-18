import os
import unittest
import uuid

os.environ.setdefault('JWT_SECRET', 'test-only-jwt-secret-for-bck-fa')

from fastapi.testclient import TestClient
from sqlalchemy import delete

from cnf.app import app
from cnf.db import SessionLocal
from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import _get_or_create_default_currency
from mod.tsk.tsk.models import Task
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


class TestTenantRbac(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    cls.client = TestClient(app)
    slug1 = f't1-{uuid.uuid4().hex[:8]}'
    slug2 = f't2-{uuid.uuid4().hex[:8]}'
    with SessionLocal() as db:
      usd_id = _get_or_create_default_currency(db, 'USD')
      t1 = Tenant(name='Org One', slug=slug1, reference_currency_id=usd_id, currency_id=usd_id)
      t2 = Tenant(name='Org Two', slug=slug2, reference_currency_id=usd_id, currency_id=usd_id)
      db.add_all([t1, t2])
      db.flush()
      admin1 = User(tenant_id=t1.id, email='admin@one.com', password=hash_password('Secret123!'), role='admin')
      member1 = User(tenant_id=t1.id, email='member@one.com', password=hash_password('Secret123!'), role='member')
      viewer1 = User(tenant_id=t1.id, email='viewer@one.com', password=hash_password('Secret123!'), role='viewer')
      db.add_all([admin1, member1, viewer1])
      db.flush()
      task_m = Task(tenant_id=t1.id, user_id=member1.id, title='Member Task')
      task_a = Task(tenant_id=t1.id, user_id=admin1.id, title='Admin Task')
      task_2 = Task(tenant_id=t2.id, title='Other Tenant Task')
      db.add_all([task_m, task_a, task_2])
      db.commit()
      cls.t1_id, cls.t2_id = t1.id, t2.id
      cls.admin1_id, cls.member1_id, cls.viewer1_id = admin1.id, member1.id, viewer1.id
      cls.task_m_id, cls.task_2_id = task_m.id, task_2.id

  @classmethod
  def tearDownClass(cls):
    with SessionLocal() as db:
      db.execute(delete(Task).where(Task.tenant_id.in_([cls.t1_id, cls.t2_id])))
      db.execute(delete(Person).where(Person.user_id.in_([cls.admin1_id, cls.member1_id, cls.viewer1_id])))
      db.execute(delete(User).where(User.tenant_id.in_([cls.t1_id, cls.t2_id])))
      db.execute(delete(Tenant).where(Tenant.id.in_([cls.t1_id, cls.t2_id])))
      db.commit()

  def _headers(self, user_id: uuid.UUID, tenant_id: uuid.UUID, email: str, role: str) -> dict[str, str]:
    token = sign_jwt({'sub': str(user_id), 'tenant_id': str(tenant_id), 'email': email, 'role': role})
    return {'Authorization': f'Bearer {token}'}

  def test_tenant_create_login_me_and_logout(self):
    slug = f'acme-{uuid.uuid4().hex[:8]}'
    reg = self.client.post('/api/tenant/create/', json={
      'name': 'Acme SaaS',
      'slug': slug,
      'email': 'owner@acme.com',
      'password': 'Password123!',
      'first_name': 'Ada',
      'last_name': 'Lovelace',
    })
    self.assertEqual(reg.status_code, 201)
    tid = uuid.UUID(reg.json()['tenant']['id'])
    uid = uuid.UUID(reg.json()['user']['id'])
    try:
      login = self.client.post('/api/auth/login/', json={
        'email': 'owner@acme.com',
        'password': 'Password123!',
        'tenant_slug': slug,
      })
      self.assertEqual(login.status_code, 200)
      token = login.json()['access_token']
      headers = {'Authorization': f'Bearer {token}'}
      self.assertEqual(self.client.get('/api/auth/me/', headers=headers).status_code, 200)
      logout = self.client.post('/api/auth/logout/', headers=headers)
      self.assertEqual(logout.status_code, 200)
      self.assertTrue(logout.json()['ok'])
    finally:
      with SessionLocal() as db:
        db.execute(delete(Person).where(Person.user_id == uid))
        db.execute(delete(User).where(User.tenant_id == tid))
        db.execute(delete(Tenant).where(Tenant.id == tid))
        db.commit()

  def test_tenant_isolation_and_roles(self):
    h_admin = self._headers(self.admin1_id, self.t1_id, 'admin@one.com', 'admin')
    res = self.client.get('/api/task/', headers=h_admin)
    self.assertEqual(res.status_code, 200)
    ids = {r['id'] for r in res.json()['results']}
    self.assertIn(str(self.task_m_id), ids)
    self.assertNotIn(str(self.task_2_id), ids)
    self.assertEqual(self.client.get('/api/tenant/', headers=h_admin).status_code, 403)

    h_member = self._headers(self.member1_id, self.t1_id, 'member@one.com', 'member')
    m_res = self.client.get('/api/task/', headers=h_member)
    self.assertEqual([r['id'] for r in m_res.json()['results']], [str(self.task_m_id)])
    self.assertEqual(self.client.get('/api/task/?is_active=false', headers=h_member).status_code, 403)
    self.assertEqual(self.client.patch(f'/api/task/{self.task_m_id}/delete/', headers=h_member).status_code, 403)

    h_viewer = self._headers(self.viewer1_id, self.t1_id, 'viewer@one.com', 'viewer')
    self.assertEqual(self.client.get('/api/task/', headers=h_viewer).status_code, 200)
    self.assertEqual(self.client.post('/api/task/create/', json={'title': 'Nope'}, headers=h_viewer).status_code, 403)

  def test_member_and_viewer_cannot_query_deleted_at_filters(self):
    from datetime import datetime, timezone

    with SessionLocal() as db:
      deleted_task = Task(
        tenant_id=self.t1_id,
        user_id=self.member1_id,
        title='Deleted Member Task',
        is_active=False,
        deleted_at=datetime.now(timezone.utc),
      )
      db.add(deleted_task)
      db.commit()
      deleted_id = str(deleted_task.id)

    queries = [
      'deleted_at__gte=2000-01-01T00:00:00Z',
      'deleted_at__lte=2100-01-01T00:00:00Z',
      'deleted_at__isnull=false',
    ]
    for headers in (
      self._headers(self.member1_id, self.t1_id, 'member@one.com', 'member'),
      self._headers(self.viewer1_id, self.t1_id, 'viewer@one.com', 'viewer'),
    ):
      for query in queries:
        res = self.client.get(f'/api/task/?{query}', headers=headers)
        self.assertEqual(res.status_code, 403)

    h_admin = self._headers(self.admin1_id, self.t1_id, 'admin@one.com', 'admin')
    for query in queries[:2]:
      res = self.client.get(f'/api/task/?{query}', headers=h_admin)
      self.assertEqual(res.status_code, 200)
      ids = [r['id'] for r in res.json()['results']]
      self.assertIn(deleted_id, ids)


if __name__ == '__main__':
  unittest.main()
