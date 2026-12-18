import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { AppModule } from '../dist/src/app.module.js';
import { PrismaService } from '../dist/src/prisma/prisma.service.js';
import { AppFilter } from '../dist/src/utl/all-exceptions.filter.js';
import { hashPassword } from '../dist/src/utl/security.util.js';
import { TaskService } from '../dist/src/mod/tsk/tsk/tsk.service.js';

process.env.JWT_SECRET = 'test-only-secret-for-e2e';

const TENANT_A = '01950000-0000-7000-8000-0000000000a0';
const TENANT_B = '01950000-0000-7000-8000-0000000000b0';
const USER_A_ADMIN = '01950000-0000-7000-8000-0000000000a1';
const USER_A_MEMBER1 = '01950000-0000-7000-8000-0000000000a2';
const USER_A_MEMBER2 = '01950000-0000-7000-8000-0000000000a3';
const USER_B_ADMIN = '01950000-0000-7000-8000-0000000000b1';
const TASK_B_ID = '01950000-0000-7000-8000-000000000b01';
const TASK_A_M2_ID = '01950000-0000-7000-8000-000000000a02';

function matchWhere(row, where, store) {
  if (!where || Object.keys(where).length === 0) return true;
  if (Array.isArray(where.AND)) {
    return where.AND.every((part) => matchWhere(row, part, store));
  }
  if (Array.isArray(where.OR)) {
    return where.OR.some((part) => matchWhere(row, part, store));
  }
  for (const [key, cond] of Object.entries(where)) {
    if (key === 'tenant' && cond && typeof cond === 'object') {
      const tenant = store.tenants.find((t) => t.id === row.tenant_id);
      if (!tenant || !matchWhere(tenant, cond, store)) return false;
      continue;
    }
    const val = row[key];
    if (cond === null || typeof cond !== 'object' || cond instanceof Date) {
      if (val !== cond) return false;
    } else if ('equals' in cond) {
      if (val !== cond.equals) return false;
    } else if ('in' in cond) {
      if (!cond.in.includes(val)) return false;
    }
  }
  return true;
}

function createInMemoryPrisma() {
  const passHash = hashPassword('Secret123!');
  const store = {
    tenants: [
      { id: TENANT_A, name: 'Tenant A', slug: 'tenant-a', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
      { id: TENANT_B, name: 'Tenant B', slug: 'tenant-b', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
    ],
    users: [
      { id: USER_A_ADMIN, tenant_id: TENANT_A, email: 'shared@acme.com', password: passHash, role: 'admin', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
      { id: USER_A_MEMBER1, tenant_id: TENANT_A, email: 'm1@acme.com', password: passHash, role: 'member', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
      { id: USER_A_MEMBER2, tenant_id: TENANT_A, email: 'm2@acme.com', password: passHash, role: 'member', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
      { id: USER_B_ADMIN, tenant_id: TENANT_B, email: 'shared@acme.com', password: passHash, role: 'admin', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
    ],
    currencies: [],
    persons: [],
    tasks: [
      { id: TASK_B_ID, tenant_id: TENANT_B, user_id: USER_B_ADMIN, title: 'SECRETO-DE-B', description: null, status: 'red', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
      { id: TASK_A_M2_ID, tenant_id: TENANT_A, user_id: USER_A_MEMBER2, title: 'Task of M2', description: null, status: 'yellow', is_active: true, deleted_at: null, created_at: new Date(), updated_at: new Date() },
    ],
  };

  const makeDelegate = (tableName) => ({
    count: async ({ where } = {}) => store[tableName].filter((r) => matchWhere(r, where, store)).length,
    findMany: async ({ where, include, omit } = {}) => {
      const rows = store[tableName].filter((r) => matchWhere(r, where, store));
      return rows.map((r) => {
        const copy = { ...r };
        if (omit) {
          for (const k of Object.keys(omit)) {
            if (omit[k]) delete copy[k];
          }
        }
        if (include?.tenant) {
          copy.tenant = store.tenants.find((t) => t.id === r.tenant_id) ?? null;
        }
        if (include?.person) {
          copy.person = store.persons.find((p) => p.user_id === r.id) ?? null;
        }
        return copy;
      });
    },
    findFirst: async ({ where, include, omit } = {}) => {
      const found = store[tableName].find((r) => matchWhere(r, where, store));
      if (!found) return null;
      const copy = { ...found };
      if (omit) {
        for (const k of Object.keys(omit)) {
          if (omit[k]) delete copy[k];
        }
      }
      if (include?.tenant) {
        copy.tenant = store.tenants.find((t) => t.id === found.tenant_id) ?? null;
      }
      if (include?.person) {
        copy.person = store.persons.find((p) => p.user_id === found.id) ?? null;
      }
      return copy;
    },
    create: async ({ data, omit } = {}) => {
      const row = {
        is_active: true,
        deleted_at: null,
        created_at: new Date(),
        updated_at: new Date(),
        ...data,
      };
      store[tableName].push(row);
      const copy = { ...row };
      if (omit) {
        for (const k of Object.keys(omit)) {
          if (omit[k]) delete copy[k];
        }
      }
      return copy;
    },
    updateMany: async ({ where, data } = {}) => {
      let count = 0;
      for (const row of store[tableName]) {
        if (matchWhere(row, where, store)) {
          Object.assign(row, data, { updated_at: new Date() });
          count++;
        }
      }
      return { count };
    },
  });

  const prisma = {
    store,
    tenant: makeDelegate('tenants'),
    currency: makeDelegate('currencies'),
    user: makeDelegate('users'),
    person: makeDelegate('persons'),
    task: makeDelegate('tasks'),
    $transaction: async (fn) => fn(prisma),
  };
  return prisma;
}

async function createTestApp(prisma) {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(PrismaService)
    .useValue(prisma)
    .compile();

  const app = moduleRef.createNestApplication(new FastifyAdapter(), { logger: false });
  app.useGlobalFilters(new AppFilter());
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
  await app.getHttpAdapter().getInstance().ready();
  return app;
}

describe('E2E SaaS Multi-Tenant & Security (Fastify app.inject)', () => {
  it('enforces login -> create task -> list isolation, IDOR 404, member RBAC, and cross-tenant user_id 400', async () => {
    const prisma = createInMemoryPrisma();
    const app = await createTestApp(prisma);
    const fastify = app.getHttpAdapter().getInstance();

    try {
      // 1. Login as Admin A (with tenant_slug because shared@acme.com is in both A and B)
      const loginA = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'shared@acme.com', password: 'Secret123!', tenant_slug: 'tenant-a' },
      });
      assert.equal(loginA.statusCode, 201);
      const tokenA = loginA.json().access_token;
      assert.ok(tokenA);

      // 2. Create task as Admin A -> 201 with tenant_id = TENANT_A
      const createRes = await fastify.inject({
        method: 'POST',
        url: '/api/task/create',
        headers: { authorization: `Bearer ${tokenA}` },
        payload: { title: 'Tarea de A' },
      });
      assert.equal(createRes.statusCode, 201);
      const createdTask = createRes.json();
      assert.equal(createdTask.tenant_id, TENANT_A);

      // 3. List tasks as Admin A -> only Tenant A tasks, never SECRETO-DE-B
      const listRes = await fastify.inject({
        method: 'GET',
        url: '/api/task',
        headers: { authorization: `Bearer ${tokenA}` },
      });
      assert.equal(listRes.statusCode, 200);
      const titles = listRes.json().results.map((t) => t.title);
      assert.ok(titles.includes('Tarea de A'));
      assert.equal(titles.includes('SECRETO-DE-B'), false);

      // 4. List users as Admin A -> only Tenant A users
      const usersRes = await fastify.inject({
        method: 'GET',
        url: '/api/user',
        headers: { authorization: `Bearer ${tokenA}` },
      });
      assert.equal(usersRes.statusCode, 200);
      assert.ok(usersRes.json().results.every((u) => u.tenant_id === TENANT_A));

      // 5. IDOR between tenants: detail, update, delete on TASK_B_ID -> 404
      assert.equal(
        (await fastify.inject({ method: 'GET', url: `/api/task/${TASK_B_ID}`, headers: { authorization: `Bearer ${tokenA}` } })).statusCode,
        404,
      );
      assert.equal(
        (
          await fastify.inject({
            method: 'PATCH',
            url: `/api/task/${TASK_B_ID}/update`,
            headers: { authorization: `Bearer ${tokenA}` },
            payload: { title: 'HACKED-BY-A' },
          })
        ).statusCode,
        404,
      );
      assert.equal(prisma.store.tasks.find((t) => t.id === TASK_B_ID).title, 'SECRETO-DE-B');
      assert.equal(
        (await fastify.inject({ method: 'PATCH', url: `/api/task/${TASK_B_ID}/delete`, headers: { authorization: `Bearer ${tokenA}` } })).statusCode,
        404,
      );
      assert.equal(prisma.store.tasks.find((t) => t.id === TASK_B_ID).is_active, true);

      // 6. Cross-tenant user_id on create & update -> 400
      const crossCreate = await fastify.inject({
        method: 'POST',
        url: '/api/task/create',
        headers: { authorization: `Bearer ${tokenA}` },
        payload: { title: 'Cross', user_id: USER_B_ADMIN },
      });
      assert.equal(crossCreate.statusCode, 400);

      const crossUpdate = await fastify.inject({
        method: 'PATCH',
        url: `/api/task/${createdTask.id}/update`,
        headers: { authorization: `Bearer ${tokenA}` },
        payload: { user_id: USER_B_ADMIN },
      });
      assert.equal(crossUpdate.statusCode, 400);

      // 7. Title > 150 chars -> 400
      const longTitle = await fastify.inject({
        method: 'POST',
        url: '/api/task/create',
        headers: { authorization: `Bearer ${tokenA}` },
        payload: { title: 'x'.repeat(151) },
      });
      assert.equal(longTitle.statusCode, 400);

      // 8. Member A1 sees only own tasks and gets 403 on is_active=false
      const loginM1 = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'm1@acme.com', password: 'Secret123!' },
      });
      assert.equal(loginM1.statusCode, 201);
      const tokenM1 = loginM1.json().access_token;

      const m1Create = await fastify.inject({
        method: 'POST',
        url: '/api/task/create',
        headers: { authorization: `Bearer ${tokenM1}` },
        payload: { title: 'M1 Own Task' },
      });
      assert.equal(m1Create.statusCode, 201);
      assert.equal(m1Create.json().user_id, USER_A_MEMBER1);

      const m1List = await fastify.inject({
        method: 'GET',
        url: '/api/task',
        headers: { authorization: `Bearer ${tokenM1}` },
      });
      assert.equal(m1List.statusCode, 200);
      assert.ok(m1List.json().results.every((t) => t.user_id === USER_A_MEMBER1));
      assert.equal(m1List.json().results.some((t) => t.id === TASK_A_M2_ID), false);

      const m1InactiveList = await fastify.inject({
        method: 'GET',
        url: '/api/task?is_active=false',
        headers: { authorization: `Bearer ${tokenM1}` },
      });
      assert.equal(m1InactiveList.statusCode, 403);

      const m1InactiveDetail = await fastify.inject({
        method: 'GET',
        url: `/api/task/${m1Create.json().id}?is_active=false`,
        headers: { authorization: `Bearer ${tokenM1}` },
      });
      assert.equal(m1InactiveDetail.statusCode, 403);
    } finally {
      await app.close();
    }
  });

  it('prevents login enumeration and enforces 10/min rate limiting on auth/login and tenant/create', async () => {
    const prisma = createInMemoryPrisma();
    const app = await createTestApp(prisma);
    const fastify = app.getHttpAdapter().getInstance();

    try {
      // Uniform 401 Invalid credentials for non-existent, wrong password, and multi-tenant collision
      const bad1 = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'nobody@acme.com', password: 'Secret123!' },
      });
      const bad2 = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'm1@acme.com', password: 'WrongPassword!' },
      });
      const bad3 = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'shared@acme.com', password: 'Secret123!' },
      });
      assert.equal(bad1.statusCode, 401);
      assert.equal(bad2.statusCode, 401);
      assert.equal(bad3.statusCode, 401);
      assert.equal(bad1.json().message, 'Invalid credentials');
      assert.equal(bad2.json().message, 'Invalid credentials');
      assert.equal(bad3.json().message, 'Invalid credentials');

      // Public tenant/create rejects orphan {name, slug} -> 400
      const orphanRes = await fastify.inject({
        method: 'POST',
        url: '/api/tenant/create',
        payload: { name: 'Orphan', slug: 'orphan' },
      });
      assert.equal(orphanRes.statusCode, 400);

      // Valid tenant/create -> 201
      const validTenant = await fastify.inject({
        method: 'POST',
        url: '/api/tenant/create',
        payload: {
          name: 'Gamma Corp',
          slug: 'gamma-corp',
          email: 'owner@gamma.com',
          password: 'Secret123!',
          first_name: 'Grace',
          last_name: 'Hopper',
        },
      });
      assert.equal(validTenant.statusCode, 201);
      assert.ok(validTenant.json().tenant);
      assert.ok(validTenant.json().user);

      // Rate limit on auth/login (3 already sent above -> 7 more allowed, 11th -> 429)
      for (let i = 0; i < 7; i++) {
        const res = await fastify.inject({
          method: 'POST',
          url: '/api/auth/login',
          payload: { email: 'nobody@acme.com', password: 'x' },
        });
        assert.equal(res.statusCode, 401);
      }
      const login429 = await fastify.inject({
        method: 'POST',
        url: '/api/auth/login',
        payload: { email: 'nobody@acme.com', password: 'x' },
      });
      assert.equal(login429.statusCode, 429);

      // Rate limit on tenant/create (2 already sent above -> 8 more allowed, 11th -> 429)
      for (let i = 0; i < 8; i++) {
        const res = await fastify.inject({
          method: 'POST',
          url: '/api/tenant/create',
          payload: { name: 'Orphan', slug: `orphan-${i}` },
        });
        assert.equal(res.statusCode, 400);
      }
      const tenant429 = await fastify.inject({
        method: 'POST',
        url: '/api/tenant/create',
        payload: { name: 'Orphan', slug: 'orphan-limit' },
      });
      assert.equal(tenant429.statusCode, 429);
    } finally {
      await app.close();
    }
  });

  it('fails closed in BaseService when scopeConfig is set and no tenant context exists', async () => {
    const prisma = createInMemoryPrisma();
    const svc = new TaskService(prisma);
    await assert.rejects(() => svc.listTask({}), UnauthorizedException);
    await assert.rejects(() => svc.detailTask(TASK_B_ID), UnauthorizedException);
    await assert.rejects(() => svc.createTask({ title: 'No ctx' }), UnauthorizedException);
    await assert.rejects(() => svc.updateTask(TASK_B_ID, { title: 'No ctx' }), UnauthorizedException);
    await assert.rejects(() => svc.deleteTask(TASK_B_ID), UnauthorizedException);
    await assert.rejects(() => svc.restoreTask(TASK_B_ID), UnauthorizedException);
  });
});
