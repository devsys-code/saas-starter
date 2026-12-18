from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import get_or_create_default_currency
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class TenantApiTests(APITestCase):
  def setUp(self):
    cache.clear()
    usd = get_or_create_default_currency('USD')
    self.t1 = Tenant.objects.create(name='Tenant One', slug='tenant-one', reference_currency=usd, currency=usd)
    self.t2 = Tenant.objects.create(name='Tenant Two', slug='tenant-two', reference_currency=usd, currency=usd)
    self.global_user = User.objects.create(
      tenant=self.t1,
      email='global@saas.com',
      password=hash_password('Secret123!'),
      role='tenant',
    )
    self.admin1 = User.objects.create(
      tenant=self.t1,
      email='admin@one.com',
      password=hash_password('Secret123!'),
      role='admin',
    )

  def tearDown(self):
    cache.clear()

  def _auth(self, user: User):
    token = sign_jwt({
      'sub': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
    })
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

  def test_create_tenant_requires_admin_fields(self):
    resp = self.client.post('/api/tenant/create/', {
      'name': 'Orphan Org',
      'slug': 'orphan-org',
    }, format='json')
    self.assertEqual(resp.status_code, 400)
    data = resp.json()
    for field in ('email', 'password', 'first_name', 'last_name'):
      self.assertIn(field, data)
    self.assertFalse(Tenant.objects.filter(slug='orphan-org').exists())

  def test_create_tenant_throttled_after_limit(self):
    for idx in range(10):
      resp = self.client.post('/api/tenant/create/', {
        'name': f'Org {idx}',
        'slug': f'org-rate-{idx}',
        'email': f'owner{idx}@org.com',
        'password': 'Password123!',
        'first_name': 'Owner',
        'last_name': 'User',
      }, format='json')
      self.assertEqual(resp.status_code, 201)

    throttled = self.client.post('/api/tenant/create/', {
      'name': 'Org 11',
      'slug': 'org-rate-11',
      'email': 'owner11@org.com',
      'password': 'Password123!',
      'first_name': 'Owner',
      'last_name': 'User',
    }, format='json')
    self.assertEqual(throttled.status_code, 429)

  def test_only_global_tenant_role_can_list_and_manage_tenants(self):
    self._auth(self.admin1)
    self.assertEqual(self.client.get('/api/tenant/').status_code, 403)
    self.assertEqual(self.client.get(f'/api/tenant/{self.t1.id}/').status_code, 403)

    self._auth(self.global_user)
    with self.assertNumQueries(3):
      resp = self.client.get('/api/tenant/')
    self.assertEqual(resp.status_code, 200)
    self.assertEqual(resp.json()['count'], 2)
