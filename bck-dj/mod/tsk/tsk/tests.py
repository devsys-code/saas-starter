from unittest.mock import patch

from django.db import OperationalError
from django.test import override_settings
from rest_framework.test import APITestCase

from mod.tnt.tnt.models import Tenant
from mod.tnt.tnt.util import get_or_create_default_currency
from mod.tsk.tsk.models import Task
from mod.usr.usr.models import User
from utl.security import hash_password, sign_jwt


@override_settings(SECURE_SSL_REDIRECT=False)
class TaskApiFixesTests(APITestCase):
  def setUp(self):
    usd = get_or_create_default_currency('USD')
    self.tenant = Tenant.objects.create(name='Test Org', slug='test-org', reference_currency=usd, currency=usd)
    self.admin_user = User.objects.create(
      tenant=self.tenant,
      email='admin@test.org',
      password=hash_password('Secret123!'),
      role='admin',
    )
    token = sign_jwt({
      'sub': str(self.admin_user.id),
      'tenant_id': str(self.tenant.id),
      'email': self.admin_user.email,
      'role': self.admin_user.role,
    })
    self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    self.t1 = Task.objects.create(tenant=self.tenant, title='Tarea 100% real', description='Con _guion_ bajo', status='green')
    self.t2 = Task.objects.create(tenant=self.tenant, title='Otra tarea', description='Texto normal', status='red')
    self.deleted = Task.objects.create(tenant=self.tenant, title='Eliminada', description='Borrada', status='yellow')
    self.deleted.soft_delete()

  def test_404_outside_api_returns_json(self):
    resp = self.client.get('/nope')
    self.assertEqual(resp.status_code, 404)
    self.assertEqual(resp['Content-Type'], 'application/json')
    self.assertEqual(resp.json(), {'detail': 'Not found.'})

  def test_docs_require_auth_when_debug_false(self):
    with override_settings(DEBUG=False):
      resp = self.client.get('/api/docs/')
      self.assertIn(resp.status_code, {401, 403})

  def test_search_escapes_percent_and_underscore(self):
    resp_pct = self.client.get('/api/task/', {'search': '%'})
    self.assertEqual(resp_pct.status_code, 200)
    self.assertEqual([item['id'] for item in resp_pct.json()['results']], [str(self.t1.id)])

    resp_us = self.client.get('/api/task/', {'search': '_'})
    self.assertEqual(resp_us.status_code, 200)
    self.assertEqual([item['id'] for item in resp_us.json()['results']], [str(self.t1.id)])

  def test_put_resets_omitted_optional_fields_to_defaults(self):
    resp = self.client.put(
      f'/api/task/{self.t1.id}/update/',
      {'title': 'Solo titulo'},
      format='json',
    )
    self.assertEqual(resp.status_code, 200)
    data = resp.json()
    self.assertEqual(data['title'], 'Solo titulo')
    self.assertIsNone(data['description'])
    self.assertEqual(data['status'], 'yellow')

  def test_patch_preserves_omitted_fields(self):
    resp = self.client.patch(
      f'/api/task/{self.t1.id}/update/',
      {'title': 'Titulo patch'},
      format='json',
    )
    self.assertEqual(resp.status_code, 200)
    data = resp.json()
    self.assertEqual(data['title'], 'Titulo patch')
    self.assertEqual(data['description'], 'Con _guion_ bajo')
    self.assertEqual(data['status'], 'green')

  def test_description_max_length_2000(self):
    resp_ok = self.client.post(
      '/api/task/create/',
      {'title': 'Valida', 'description': 'a' * 2000},
      format='json',
    )
    self.assertEqual(resp_ok.status_code, 201)

    resp_bad = self.client.post(
      '/api/task/create/',
      {'title': 'Invalida', 'description': 'a' * 2001},
      format='json',
    )
    self.assertEqual(resp_bad.status_code, 400)
    self.assertIn('description', resp_bad.json())

  def test_list_param_validation_and_size_limits(self):
    self.assertEqual(self.client.get('/api/task/', {'size': 1000}).status_code, 200)
    resp_over = self.client.get('/api/task/', {'size': 1001})
    self.assertEqual(resp_over.status_code, 400)
    self.assertEqual(resp_over.json(), {'size': 'El tamaño de página no puede ser mayor que 1000.'})

    self.assertEqual(self.client.get('/api/task/', {'page': 1_000_001}).status_code, 400)
    self.assertEqual(self.client.get('/api/task/', {'page_size': 2}).status_code, 400)
    self.assertEqual(self.client.get('/api/task/', {'status': 'purple'}).status_code, 400)
    self.assertEqual(self.client.get('/api/task/?status=red&status=green').status_code, 400)

  def test_size_zero_returns_all_without_cap(self):
    resp = self.client.get('/api/task/', {'size': 0})
    self.assertEqual(resp.status_code, 200)
    body = resp.json()
    self.assertEqual(body['page'], 1)
    self.assertEqual(body['size'], 0)
    self.assertIsNone(body['next'])
    self.assertIsNone(body['previous'])
    self.assertEqual(body['last'], 1)
    self.assertEqual(len(body['results']), body['count'])

  def test_deleted_at_filter_implies_inactive(self):
    today = self.deleted.deleted_at.date().isoformat()
    resp = self.client.get('/api/task/', {'deleted_at': today})
    self.assertEqual(resp.status_code, 200)
    ids = [item['id'] for item in resp.json()['results']]
    self.assertEqual(ids, [str(self.deleted.id)])

  def test_db_operational_error_returns_503_with_retry_after(self):
    with patch('mod.tsk.tsk.views.ListTaskView.get_queryset', side_effect=OperationalError('too many clients')):
      resp = self.client.get('/api/task/')
    self.assertEqual(resp.status_code, 503)
    self.assertIn('Retry-After', resp)

  def test_detail_is_active_and_unknown_query_validation(self):
    self.assertEqual(self.client.get(f'/api/task/{self.t1.id}/', {'is_active': 'maybe'}).status_code, 400)
    self.assertEqual(self.client.get(f'/api/task/{self.t1.id}/', {'foo': 'bar'}).status_code, 400)
    self.assertEqual(self.client.get(f'/api/task/{self.t1.id}/?is_active=true&is_active=false').status_code, 400)
    self.assertEqual(self.client.get(f'/api/task/{self.t1.id}/', {'is_active': 'true'}).status_code, 200)
    self.assertEqual(self.client.get(f'/api/task/{self.t1.id}/', {'is_active': 'false'}).status_code, 404)
    self.assertEqual(self.client.get(f'/api/task/{self.deleted.id}/').status_code, 404)
    self.assertEqual(self.client.get(f'/api/task/{self.deleted.id}/', {'is_active': 'false'}).status_code, 200)

  def test_ordering_validation_and_behavior(self):
    for bad in ('nonexistent', '-password', 'title,nonexistent', 'title;DROP TABLE tsk_task', '--title', '-'):
      resp = self.client.get('/api/task/', {'ordering': bad})
      self.assertEqual(resp.status_code, 400, f'Expected 400 for ordering={bad!r}')
      self.assertIn('ordering', resp.json())

    self.assertEqual(self.client.get('/api/task/?ordering=title&ordering=-title').status_code, 400)

    for ok in ('title', '-title', 'status', '-created_at', 'status,-title', 'title,', ''):
      resp = self.client.get('/api/task/', {'ordering': ok})
      self.assertEqual(resp.status_code, 200, f'Expected 200 for ordering={ok!r}')

    resp_asc = self.client.get('/api/task/', {'size': 0, 'ordering': 'title'})
    self.assertEqual(resp_asc.status_code, 200)
    titles = [item['title'] for item in resp_asc.json()['results']]
    self.assertEqual(titles, sorted(titles))

    from django.core.exceptions import ImproperlyConfigured
    from drf_spectacular.generators import SchemaGenerator
    from rest_framework.views import APIView
    from utl.decorators import ordering_schema

    schema = SchemaGenerator().get_schema(request=None, public=True)
    params = schema['paths']['/api/task/']['get']['parameters']
    names = {p['name']: p for p in params}
    self.assertIn('ordering', names)
    self.assertIn('size', names)
    self.assertIn('1-1000; 0 = todos los registros', names['size'].get('description', ''))
    ordering_desc = names['ordering'].get('description', '')
    for field in ('id', 'title', 'description', 'status', 'is_active', 'created_at', 'updated_at', 'deleted_at'):
      self.assertIn(field, ordering_desc)
    self.assertIn('Por defecto: -created_at', ordering_desc)

    for path, path_item in schema['paths'].items():
      if path in {
        '/api/task/',
        '/api/tenant/',
        '/api/user/',
        '/api/person/',
        '/api/currency/',
        '/api/exchange-rate/',
        '/api/subscription/',
        '/api/payment/',
      }:
        continue
      for operation in path_item.values():
        if isinstance(operation, dict):
          op_params = [p['name'] for p in operation.get('parameters', [])]
          self.assertNotIn('ordering', op_params, f'Unexpected ordering param on {path}')

    with self.assertRaises(ImproperlyConfigured):
      @ordering_schema
      class InvalidListView(APIView):
        pass

    @ordering_schema(fields=('id', 'title'))
    class CustomFieldsListView(APIView):
      def get(self, request):
        return None

    self.assertTrue(hasattr(CustomFieldsListView.get, 'kwargs'))

  def test_delete_method_not_allowed_and_keeps_row_active(self):
    resp = self.client.delete(f'/api/task/{self.t1.id}/delete/')
    self.assertEqual(resp.status_code, 405)
    self.t1.refresh_from_db()
    self.assertTrue(self.t1.is_active)

  def test_title_max_length_150(self):
    resp_ok = self.client.post(
      '/api/task/create/',
      {'title': 'a' * 150},
      format='json',
    )
    self.assertEqual(resp_ok.status_code, 201)

    resp_bad = self.client.post(
      '/api/task/create/',
      {'title': 'a' * 151},
      format='json',
    )
    self.assertEqual(resp_bad.status_code, 400)
    self.assertIn('title', resp_bad.json())

  def test_cross_tenant_user_id_rejected_on_create_and_update(self):
    other_tenant = Tenant.objects.create(
      name='Other Org',
      slug='other-org',
      reference_currency=self.tenant.reference_currency,
      currency=self.tenant.currency,
    )
    other_user = User.objects.create(
      tenant=other_tenant,
      email='other@other.org',
      password=hash_password('Secret123!'),
      role='member',
    )
    resp_create = self.client.post(
      '/api/task/create/',
      {'title': 'Cross tenant', 'user_id': str(other_user.id)},
      format='json',
    )
    self.assertEqual(resp_create.status_code, 400)
    self.assertIn('user_id', resp_create.json())

    resp_update = self.client.patch(
      f'/api/task/{self.t1.id}/update/',
      {'user_id': str(other_user.id)},
      format='json',
    )
    self.assertEqual(resp_update.status_code, 400)
    self.assertIn('user_id', resp_update.json())

  def test_list_tasks_query_count(self):
    with self.assertNumQueries(3):
      resp = self.client.get('/api/task/')
    self.assertEqual(resp.status_code, 200)
