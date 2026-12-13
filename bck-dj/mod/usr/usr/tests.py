from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class UserApiTests(APITestCase):
  def setUp(self):
    self.t1 = Tenant.objects.create(name='Org One', slug='org-one')
    self.t2 = Tenant.objects.create(name='Org Two', slug='org-two')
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

  def test_admin_cannot_escalate_to_tenant_role_or_change_own_role(self):
    self._auth(self.admin1)
    resp_self = self.client.patch(
      f'/api/user/{self.admin1.id}/update/',
      {'role': 'tenant'},
      format='json',
    )
    self.assertEqual(resp_self.status_code, 403)

    resp_other = self.client.patch(
      f'/api/user/{self.member1.id}/update/',
      {'role': 'tenant'},
      format='json',
    )
    self.assertEqual(resp_other.status_code, 403)

    resp_remove_tenant = self.client.patch(
      f'/api/user/{self.global_user.id}/update/',
      {'role': 'member'},
      format='json',
    )
    self.assertEqual(resp_remove_tenant.status_code, 403)

    resp_own_downgrade = self.client.patch(
      f'/api/user/{self.admin1.id}/update/',
      {'role': 'member'},
      format='json',
    )
    self.assertEqual(resp_own_downgrade.status_code, 403)

    self.admin1.refresh_from_db()
    self.member1.refresh_from_db()
    self.global_user.refresh_from_db()
    self.assertEqual(self.admin1.role, 'admin')
    self.assertEqual(self.member1.role, 'member')
    self.assertEqual(self.global_user.role, 'tenant')

  def test_create_user_without_tenant_id_injects_tenant_and_rejects_duplicate_email(self):
    self._auth(self.admin1)
    resp = self.client.post('/api/user/create/', {
      'email': 'newuser@one.com',
      'password': 'Password123!',
      'role': 'member',
    }, format='json')
    self.assertEqual(resp.status_code, 201)
    self.assertEqual(resp.json()['tenant_id'], str(self.t1.id))

    dup = self.client.post('/api/user/create/', {
      'email': 'newuser@one.com',
      'password': 'Password123!',
      'role': 'viewer',
    }, format='json')
    self.assertEqual(dup.status_code, 400)
    self.assertIn('email', dup.json())

  def test_update_user_duplicate_email_returns_400_not_500(self):
    self._auth(self.admin1)
    resp = self.client.patch(
      f'/api/user/{self.member1.id}/update/',
      {'email': self.admin1.email},
      format='json',
    )
    self.assertEqual(resp.status_code, 400)
    self.assertIn('email', resp.json())

  def test_idor_between_tenants_and_list_query_count(self):
    self._auth(self.admin1)
    self.assertEqual(self.client.get(f'/api/user/{self.admin2.id}/').status_code, 404)
    self.assertEqual(
      self.client.patch(f'/api/user/{self.admin2.id}/update/', {'role': 'viewer'}, format='json').status_code,
      404,
    )
    self.assertEqual(self.client.patch(f'/api/user/{self.admin2.id}/delete/').status_code, 404)

    with self.assertNumQueries(3):
      list_resp = self.client.get('/api/user/')
    self.assertEqual(list_resp.status_code, 200)
    ids = {row['id'] for row in list_resp.json()['results']}
    self.assertIn(str(self.admin1.id), ids)
    self.assertNotIn(str(self.admin2.id), ids)

  def test_cannot_delete_self_or_delete_or_downgrade_last_admin(self):
    self._auth(self.admin1)
    resp_self = self.client.patch(f'/api/user/{self.admin1.id}/delete/')
    self.assertEqual(resp_self.status_code, 403)

    self._auth(self.global_user)
    resp_last_del = self.client.patch(f'/api/user/{self.admin1.id}/delete/')
    self.assertEqual(resp_last_del.status_code, 400)

    resp_last_downgrade = self.client.patch(
      f'/api/user/{self.admin1.id}/update/',
      {'role': 'member'},
      format='json',
    )
    self.assertEqual(resp_last_downgrade.status_code, 400)

    second_admin = User.objects.create(
      tenant=self.t1,
      email='admin2@one.com',
      password=hash_password('Secret123!'),
      role='admin',
    )
    resp_ok_downgrade = self.client.patch(
      f'/api/user/{second_admin.id}/update/',
      {'role': 'member'},
      format='json',
    )
    self.assertEqual(resp_ok_downgrade.status_code, 200)
