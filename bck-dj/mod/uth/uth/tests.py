from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import get_or_create_default_currency
from mod.tsk.tsk.models import Task
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class MultiTenantRbacTests(APITestCase):
  def setUp(self):
    usd = get_or_create_default_currency('USD')
    self.t1 = Tenant.objects.create(name='Org One', slug='org-one', reference_currency=usd, currency=usd)
    self.t2 = Tenant.objects.create(name='Org Two', slug='org-two', reference_currency=usd, currency=usd)
    self.admin1 = User.objects.create(tenant=self.t1, email='admin@one.com', password=hash_password('Secret123!'), role='admin')
    self.member1 = User.objects.create(tenant=self.t1, email='member@one.com', password=hash_password('Secret123!'), role='member')
    self.viewer1 = User.objects.create(tenant=self.t1, email='viewer@one.com', password=hash_password('Secret123!'), role='viewer')
    self.task_t1_member = Task.objects.create(tenant=self.t1, user=self.member1, title='Member Task')
    self.task_t1_other = Task.objects.create(tenant=self.t1, user=self.admin1, title='Admin Task')
    self.task_t2 = Task.objects.create(tenant=self.t2, title='Other Tenant Task')

  def _auth(self, user: User):
    token = sign_jwt({'sub': str(user.id), 'tenant_id': str(user.tenant_id), 'email': user.email, 'role': user.role})
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

  def test_tenant_create_login_me_and_logout_flow(self):
    reg = self.client.post('/api/tenant/create/', {
      'name': 'Acme SaaS',
      'slug': 'acme-saas',
      'email': 'owner@acme.com',
      'password': 'Password123!',
      'first_name': 'Ada',
      'last_name': 'Lovelace',
    }, format='json')
    self.assertEqual(reg.status_code, 201)
    self.assertNotIn('access_token', reg.json())
    self.assertEqual(reg.json()['user']['role'], 'admin')

    login = self.client.post('/api/auth/login/', {
      'email': 'owner@acme.com',
      'password': 'Password123!',
      'tenant_slug': 'acme-saas',
    }, format='json')
    self.assertEqual(login.status_code, 200)
    token = login.json()['access_token']
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    me = self.client.get('/api/auth/me/')
    self.assertEqual(me.status_code, 200)
    self.assertEqual(me.json()['user']['email'], 'owner@acme.com')

    logout = self.client.post('/api/auth/logout/')
    self.assertEqual(logout.status_code, 200)
    self.assertTrue(logout.json()['ok'])

  def test_tenant_isolation_and_roles(self):
    self._auth(self.admin1)
    list_resp = self.client.get('/api/task/')
    self.assertEqual(list_resp.status_code, 200)
    ids = {r['id'] for r in list_resp.json()['results']}
    self.assertIn(str(self.task_t1_member.id), ids)
    self.assertNotIn(str(self.task_t2.id), ids)
    self.assertEqual(self.client.get('/api/tenant/').status_code, 403)

    self._auth(self.member1)
    m_list = self.client.get('/api/task/')
    self.assertEqual([r['id'] for r in m_list.json()['results']], [str(self.task_t1_member.id)])
    self.assertEqual(self.client.get('/api/task/', {'is_active': 'false'}).status_code, 403)
    self.assertEqual(self.client.patch(f'/api/task/{self.task_t1_member.id}/delete/').status_code, 403)

    self._auth(self.viewer1)
    self.assertEqual(self.client.get('/api/task/').status_code, 200)
    self.assertEqual(self.client.post('/api/task/create/', {'title': 'Nope'}, format='json').status_code, 403)

  def test_member_and_viewer_cannot_query_deleted_at_filters(self):
    deleted_task = Task.objects.create(
      tenant=self.t1,
      user=self.member1,
      title='Deleted member task',
    )
    deleted_task.soft_delete()

    params_list = [
      {'deleted_at__gte': '2000-01-01T00:00:00Z'},
      {'deleted_at__lte': '2100-01-01T00:00:00Z'},
      {'deleted_at__isnull': 'false'},
    ]
    for user in (self.member1, self.viewer1):
      self._auth(user)
      for params in params_list:
        resp = self.client.get('/api/task/', params)
        self.assertEqual(resp.status_code, 403)

    self._auth(self.admin1)
    for params in params_list[:2]:
      resp = self.client.get('/api/task/', params)
      self.assertEqual(resp.status_code, 200)
      ids = [r['id'] for r in resp.json()['results']]
      self.assertIn(str(deleted_task.id), ids)

  def test_login_prevents_user_enumeration_and_throttles(self):
    cache.clear()
    User.objects.create(tenant=self.t2, email='admin@one.com', password=hash_password('Other123!'), role='admin')

    r_missing = self.client.post('/api/auth/login/', {
      'email': 'nonexistent@example.com',
      'password': 'WrongPassword!',
    }, format='json')
    r_multi = self.client.post('/api/auth/login/', {
      'email': 'admin@one.com',
      'password': 'WrongPassword!',
    }, format='json')
    self.assertIn(r_missing.status_code, {401, 403})
    self.assertEqual(r_missing.status_code, r_multi.status_code)
    self.assertEqual(r_missing.json(), {'detail': 'Invalid credentials.'})
    self.assertEqual(r_multi.json(), {'detail': 'Invalid credentials.'})

    for _ in range(8):
      resp = self.client.post('/api/auth/login/', {
        'email': 'nonexistent@example.com',
        'password': 'WrongPassword!',
      }, format='json')
      self.assertIn(resp.status_code, {401, 403})

    throttled = self.client.post('/api/auth/login/', {
      'email': 'nonexistent@example.com',
      'password': 'WrongPassword!',
    }, format='json')
    self.assertEqual(throttled.status_code, 429)
    cache.clear()
