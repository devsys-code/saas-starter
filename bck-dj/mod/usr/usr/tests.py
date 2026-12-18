from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import get_or_create_default_currency
from mod.usr.per.models import Person
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class UserApiTests(APITestCase):
  def setUp(self):
    usd = get_or_create_default_currency('USD')
    self.t1 = Tenant.objects.create(name='Org One', slug='org-one', reference_currency=usd, currency=usd)
    self.t2 = Tenant.objects.create(name='Org Two', slug='org-two', reference_currency=usd, currency=usd)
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
    self.member1 = User.objects.create(
      tenant=self.t1,
      email='member@one.com',
      password=hash_password('Secret123!'),
      role='member',
    )
    self.admin2 = User.objects.create(
      tenant=self.t2,
      email='admin@two.com',
      password=hash_password('Secret123!'),
      role='admin',
    )

  def _auth(self, user: User):
    token = sign_jwt({
      'sub': str(user.id),
      'tenant_id': str(user.tenant_id),
      'email': user.email,
      'role': user.role,
    })
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

  def test_usr_only_exposes_self_detail_and_password_update(self):
    self._auth(self.member1)
    self.assertEqual(self.client.get(f'/api/user/{self.member1.id}/').status_code, 200)
    self.assertEqual(
      self.client.patch(f'/api/user/{self.member1.id}/update/', {'password': 'NewSecret123!'}, format='json').status_code,
      200,
    )
    self.assertEqual(self.client.get(f'/api/user/{self.admin1.id}/').status_code, 403)
    self.assertEqual(
      self.client.patch(f'/api/user/{self.admin1.id}/update/', {'password': 'NewSecret123!'}, format='json').status_code,
      403,
    )
    self.assertEqual(
      self.client.patch(f'/api/user/{self.member1.id}/update/', {'role': 'admin'}, format='json').status_code,
      400,
    )
    self.assertIn(self.client.get('/api/user/').status_code, (404, 405))
    self.assertIn(self.client.post('/api/user/create/', {}, format='json').status_code, (404, 405))
    self.assertIn(self.client.patch(f'/api/user/{self.member1.id}/delete/').status_code, (404, 405))
    self.assertIn(self.client.patch(f'/api/user/{self.member1.id}/restore/').status_code, (404, 405))

  def test_person_manages_role_escalation_duplicate_email_and_last_admin(self):
    self._auth(self.admin1)
    p_admin1 = Person.objects.create(user=self.admin1, first_name='Admin', last_name='One')
    p_member1 = Person.objects.create(user=self.member1, first_name='Member', last_name='One')
    p_global = Person.objects.create(user=self.global_user, first_name='Global', last_name='User')

    self.assertEqual(
      self.client.patch(f'/api/person/{p_admin1.id}/update/', {'role': 'tenant'}, format='json').status_code,
      403,
    )
    self.assertEqual(
      self.client.patch(f'/api/person/{p_member1.id}/update/', {'role': 'tenant'}, format='json').status_code,
      403,
    )
    self.assertEqual(
      self.client.patch(f'/api/person/{p_global.id}/update/', {'role': 'member'}, format='json').status_code,
      403,
    )
    self.assertEqual(
      self.client.patch(f'/api/person/{p_admin1.id}/update/', {'role': 'member'}, format='json').status_code,
      403,
    )
    self._auth(self.global_user)
    self.assertEqual(
      self.client.patch(f'/api/person/{p_admin1.id}/update/', {'role': 'member'}, format='json').status_code,
      400,
    )
    self._auth(self.admin1)
    self.assertEqual(self.client.patch(f'/api/person/{p_admin1.id}/delete/').status_code, 403)

    resp = self.client.post('/api/person/create/', {
      'email': 'newuser@one.com',
      'password': 'Password123!',
      'role': 'admin',
      'first_name': 'New',
      'last_name': 'Admin',
    }, format='json')
    self.assertEqual(resp.status_code, 201)
    new_person_id = resp.json()['id']
    self.assertEqual(resp.json()['user_email'], 'newuser@one.com')

    dup = self.client.post('/api/person/create/', {
      'email': 'newuser@one.com',
      'password': 'Password123!',
      'role': 'member',
      'first_name': 'Dup',
      'last_name': 'User',
    }, format='json')
    self.assertEqual(dup.status_code, 400)
    self.assertIn('email', dup.json())

    self.assertEqual(self.client.patch(f'/api/person/{new_person_id}/delete/').status_code, 200)
