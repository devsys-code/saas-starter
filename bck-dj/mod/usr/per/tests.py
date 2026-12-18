from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import get_or_create_default_currency
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class PersonApiTests(APITestCase):
  def setUp(self):
    usd = get_or_create_default_currency('USD')
    self.t1 = Tenant.objects.create(name='Org One', slug='org-one', reference_currency=usd, currency=usd)
    self.t2 = Tenant.objects.create(name='Org Two', slug='org-two', reference_currency=usd, currency=usd)
    self.admin1 = User.objects.create(
      tenant=self.t1,
      email='admin@one.com',
      password=hash_password('Secret123!'),
      role='admin',
    )
    self.member1 = User.objects.create(
      tenant=self.t1,
      email='member@one.com',
      password=hash_password('Secret123!'),
      role='member',
    )
    self.user2 = User.objects.create(
      tenant=self.t2,
      email='user@two.com',
      password=hash_password('Secret123!'),
      role='member',
    )
    self.person1 = Person.objects.create(user=self.admin1, first_name='Admin', last_name='One')
    self.person2 = Person.objects.create(user=self.user2, first_name='User', last_name='Two')

  def _auth(self, user: User):
    token = sign_jwt({
      'sub': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
    })
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

  def test_duplicate_person_for_same_user_returns_400_not_500(self):
    self._auth(self.admin1)
    resp = self.client.post('/api/person/create/', {
      'user_id': str(self.admin1.id),
      'first_name': 'Duplicate',
      'last_name': 'Person',
    }, format='json')
    self.assertEqual(resp.status_code, 400)
    self.assertIn('user_id', resp.json())

  def test_cross_tenant_user_id_rejected_on_create(self):
    self._auth(self.admin1)
    resp = self.client.post('/api/person/create/', {
      'user_id': str(self.user2.id),
      'first_name': 'Cross',
      'last_name': 'Tenant',
    }, format='json')
    self.assertEqual(resp.status_code, 400)
    self.assertIn('user_id', resp.json())

  def test_idor_between_tenants_and_list_query_count(self):
    self._auth(self.admin1)
    self.assertEqual(self.client.get(f'/api/person/{self.person2.id}/').status_code, 404)
    self.assertEqual(
      self.client.patch(f'/api/person/{self.person2.id}/update/', {'first_name': 'Hacked'}, format='json').status_code,
      404,
    )

    with self.assertNumQueries(3):
      list_resp = self.client.get('/api/person/')
    self.assertEqual(list_resp.status_code, 200)
    ids = {row['id'] for row in list_resp.json()['results']}
    self.assertIn(str(self.person1.id), ids)
    self.assertNotIn(str(self.person2.id), ids)
