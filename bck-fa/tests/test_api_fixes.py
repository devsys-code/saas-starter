from datetime import datetime, timedelta, timezone
import json
import os
import unittest
import uuid

os.environ.setdefault('JWT_SECRET', 'test-only-jwt-secret-for-bck-fa')

from fastapi.testclient import TestClient
from sqlalchemy import delete

from cnf.app import app
from cnf.config import settings
from cnf.db import SessionLocal, engine
from mod.tnt.tnt.models import Tenant
from mod.tsk.tsk.models import Task
from mod.usr.per.models import Person
from mod.usr.usr.models import User
import utl.crud as crud_module


class TestApiFixes(unittest.TestCase):
  @classmethod
  def setUpClass(cls):
    cls.client = TestClient(app)
    slug = f'fix-{uuid.uuid4().hex[:8]}'
    reg = cls.client.post('/api/tenant/create/', json={
      'name': 'Fixes Org',
      'slug': slug,
      'email': f'admin@{slug}.com',
      'password': 'Password123!',
      'first_name': 'Fix',
      'last_name': 'Tester',
    })
    assert reg.status_code == 201, reg.text
    data = reg.json()
    cls._tenant_id = uuid.UUID(data['tenant']['id'])
    cls._user_id = uuid.UUID(data['user']['id'])
    login = cls.client.post('/api/auth/login/', json={
      'email': f'admin@{slug}.com',
      'password': 'Password123!',
      'tenant_slug': slug,
    })
    assert login.status_code == 200, login.text
    cls.client.headers.update({'Authorization': f"Bearer {login.json()['access_token']}"})

  @classmethod
  def tearDownClass(cls):
    with SessionLocal() as db:
      db.execute(delete(Task).where(Task.tenant_id == cls._tenant_id))
      db.execute(delete(Person).where(Person.user_id == cls._user_id))
      db.execute(delete(User).where(User.tenant_id == cls._tenant_id))
      db.execute(delete(Tenant).where(Tenant.id == cls._tenant_id))
      db.commit()

  def _delete_task_row(self, task_id: str | uuid.UUID):
    uid = uuid.UUID(str(task_id))
    with SessionLocal() as db:
      db.execute(delete(Task).where(Task.id == uid))
      db.commit()

  def test_01_body_size_limit_content_length_and_chunked(self):
    # Content-Length exceeding max_body_bytes -> 413
    oversized = b'{"title":"pad-cl","description":"' + (b'a' * (settings.max_body_bytes + 100)) + b'"}'
    resp = self.client.post(
      '/api/task/create/',
      content=oversized,
      headers={'Content-Type': 'application/json'},
    )
    self.assertEqual(resp.status_code, 413)

    # Chunked/streaming without Content-Length exceeding max_body_bytes -> 413 and no row created
    unique_title = f'pad-chunked-{uuid.uuid4()}'
    prefix = f'{{"title":"{unique_title}","description":"'.encode('utf-8')
    chunk = b' ' * 65536
    chunks_needed = (settings.max_body_bytes // len(chunk)) + 2

    def chunk_gen():
      yield prefix
      for _ in range(chunks_needed):
        yield chunk
      yield b'"}'

    resp_chunked = self.client.post(
      '/api/task/create/',
      content=chunk_gen(),
      headers={'Content-Type': 'application/json'},
    )
    self.assertEqual(resp_chunked.status_code, 413)

    # Verify no row was created
    list_resp = self.client.get(f'/api/task/?title__exact={unique_title}')
    self.assertEqual(list_resp.status_code, 200)
    self.assertEqual(list_resp.json()['count'], 0)

    # Small chunked request succeeds
    small_title = f'small-chunked-{uuid.uuid4()}'

    def small_gen():
      yield json.dumps({'title': small_title}).encode('utf-8')

    ok_resp = self.client.post(
      '/api/task/create/',
      content=small_gen(),
      headers={'Content-Type': 'application/json'},
    )
    self.assertEqual(ok_resp.status_code, 201)
    self._delete_task_row(ok_resp.json()['id'])

  def test_02_patch_partial_and_full_update(self):
    create_resp = self.client.post(
      '/api/task/create/',
      json={'title': 'prev', 'description': 'desc previa', 'status': 'red'},
    )
    self.assertEqual(create_resp.status_code, 201)
    task_id = create_resp.json()['id']
    try:
      # Partial PATCH with only title leaves description and status intact
      patch_partial = self.client.patch(f'/api/task/{task_id}/update/', json={'title': 'nuevo'})
      self.assertEqual(patch_partial.status_code, 200)
      body = patch_partial.json()
      self.assertEqual(body['title'], 'nuevo')
      self.assertEqual(body['description'], 'desc previa')
      self.assertEqual(body['status'], 'red')

      # Full PATCH with all 3 fields updates all of them
      patch_full = self.client.patch(
        f'/api/task/{task_id}/update/',
        json={'title': 't', 'description': 'd', 'status': 'green'},
      )
      self.assertEqual(patch_full.status_code, 200)
      body_full = patch_full.json()
      self.assertEqual(body_full['title'], 't')
      self.assertEqual(body_full['description'], 'd')
      self.assertEqual(body_full['status'], 'green')

      # Explicit null on title or status -> 422
      self.assertEqual(self.client.patch(f'/api/task/{task_id}/update/', json={'title': None}).status_code, 422)
      self.assertEqual(self.client.patch(f'/api/task/{task_id}/update/', json={'status': None}).status_code, 422)

      # PUT and DELETE methods are no longer exposed -> 405
      self.assertEqual(self.client.put(f'/api/task/{task_id}/update/', json={'title': 'x'}).status_code, 405)
      self.assertEqual(self.client.delete(f'/api/task/{task_id}/delete/').status_code, 405)

      # Soft delete and restore via PATCH
      del_resp = self.client.patch(f'/api/task/{task_id}/delete/')
      self.assertEqual(del_resp.status_code, 200)
      self.assertFalse(del_resp.json()['is_active'])
      self.assertIsNotNone(del_resp.json()['deleted_at'])
      self.assertEqual(self.client.patch(f'/api/task/{task_id}/delete/').status_code, 404)

      restore_resp = self.client.patch(f'/api/task/{task_id}/restore/')
      self.assertEqual(restore_resp.status_code, 200)
      self.assertTrue(restore_resp.json()['is_active'])
      self.assertIsNone(restore_resp.json()['deleted_at'])
      self.assertEqual(self.client.patch(f'/api/task/{task_id}/restore/').status_code, 404)
    finally:
      self._delete_task_row(task_id)

  def test_03_openapi_and_query_param_validation(self):
    schema = self.client.get('/openapi.json').json()
    paths = schema['paths']
    self.assertNotIn('put', paths['/api/task/{item_id}/update/'])
    self.assertIn('patch', paths['/api/task/{item_id}/update/'])
    self.assertNotIn('delete', paths['/api/task/{item_id}/delete/'])
    self.assertIn('patch', paths['/api/task/{item_id}/delete/'])

    task_operations = {
      op['operationId'].split('_api_')[0]
      for path_item in paths.values()
      for op in path_item.values()
      if isinstance(op, dict) and 'Tasks' in op.get('tags', [])
    }
    self.assertEqual(
      task_operations,
      {'listTask', 'detailTask', 'createTask', 'updateTask', 'deleteTask', 'restoreTask'},
    )

    # Invalid status enum -> 422
    self.assertEqual(self.client.get('/api/task/?status=purple').status_code, 422)
    self.assertEqual(self.client.get('/api/task/?status=123').status_code, 422)

    # Unknown query param -> 422
    self.assertEqual(self.client.get('/api/task/?page_size=2').status_code, 422)

    # Repeated query params -> 422
    self.assertEqual(self.client.get('/api/task/?status=red&status=green').status_code, 422)
    self.assertEqual(self.client.get('/api/task/?title=a&title=b').status_code, 422)

    # deleted_at filter without is_active implicitly sets is_active=false
    create_resp = self.client.post('/api/task/create/', json={'title': f'del-filter-{uuid.uuid4()}'})
    self.assertEqual(create_resp.status_code, 201)
    task_id = create_resp.json()['id']
    try:
      del_resp = self.client.patch(f'/api/task/{task_id}/delete/')
      self.assertEqual(del_resp.status_code, 200)
      today = datetime.now(timezone.utc).date().isoformat()
      tomorrow = (datetime.now(timezone.utc) + timedelta(days=1)).date().isoformat()
      list_resp = self.client.get(f'/api/task/?deleted_at__range={today},{tomorrow}&id={task_id}')
      self.assertEqual(list_resp.status_code, 200)
      self.assertEqual(list_resp.json()['count'], 1)
      self.assertFalse(list_resp.json()['results'][0]['is_active'])
    finally:
      self._delete_task_row(task_id)

  def test_04_db_pool_config(self):
    self.assertEqual(settings.db_pool_size, 5)
    self.assertEqual(settings.db_max_overflow, 5)
    self.assertEqual(engine.pool.size(), 5)
    self.assertEqual(engine.pool._max_overflow, 5)
    self.assertTrue(engine.pool._pre_ping)

  def test_05_size_limits(self):
    self.assertEqual(crud_module.MAX_PAGE_SIZE, 1000)
    self.assertFalse(hasattr(crud_module, 'MAX_EXPORT_SIZE'))

    resp_1000 = self.client.get('/api/task/?size=1000')
    self.assertEqual(resp_1000.status_code, 200)
    self.assertEqual(resp_1000.json()['size'], 1000)

    resp_1001 = self.client.get('/api/task/?size=1001')
    self.assertEqual(resp_1001.status_code, 422)

    resp_5000 = self.client.get('/api/task/?size=5000')
    self.assertEqual(resp_5000.status_code, 422)

    resp_0 = self.client.get('/api/task/?size=0')
    self.assertEqual(resp_0.status_code, 200)
    data = resp_0.json()
    self.assertEqual(data['page'], 1)
    self.assertEqual(data['size'], 0)
    self.assertIsNone(data['next'])
    self.assertIsNone(data['previous'])
    self.assertEqual(data['first'], 1)
    self.assertEqual(data['last'], 1)
    self.assertEqual(len(data['results']), data['count'])

  def test_06_ordering_validation_and_openapi(self):
    for bad in ('nonexistent', '-password', 'title,nonexistent', 'title;DROP TABLE tsk_task', '--title', '-'):
      resp = self.client.get('/api/task/', params={'ordering': bad})
      self.assertEqual(resp.status_code, 422, f'Expected 422 for ordering={bad!r}')
      self.assertTrue(resp.json()['detail'].startswith('ordering:'))

    self.assertEqual(self.client.get('/api/task/?ordering=title&ordering=-title').status_code, 422)

    for ok in ('title', '-title', 'status', '-created_at', 'status,-title', 'title,', ''):
      resp = self.client.get('/api/task/', params={'ordering': ok})
      self.assertEqual(resp.status_code, 200, f'Expected 200 for ordering={ok!r}')

    t1 = self.client.post('/api/task/create/', json={'title': 'AAA-order-test'}).json()['id']
    t2 = self.client.post('/api/task/create/', json={'title': 'ZZZ-order-test'}).json()['id']
    try:
      resp_asc = self.client.get('/api/task/', params={'size': 0, 'ordering': 'title'})
      self.assertEqual(resp_asc.status_code, 200)
      titles = [item['title'] for item in resp_asc.json()['results']]
      self.assertLess(titles.index('AAA-order-test'), titles.index('ZZZ-order-test'))
    finally:
      self._delete_task_row(t1)
      self._delete_task_row(t2)

    schema = self.client.get('/openapi.json').json()
    params = schema['paths']['/api/task/']['get']['parameters']
    names = {p['name']: p for p in params}
    self.assertIn('ordering', names)
    self.assertIn('created_at', names['ordering'].get('description', ''))


if __name__ == '__main__':
  unittest.main()
