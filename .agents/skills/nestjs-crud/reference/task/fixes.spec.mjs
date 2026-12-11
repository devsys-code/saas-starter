import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, Module, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter } from '@nestjs/platform-fastify';
import { buildGenericPrismaOrderBy, buildGenericPrismaWhere, DetailQueryPipe } from '../dist/src/utl/filter.js';
import { BaseCrudService } from '../dist/src/utl/crud.service.js';
import { getPaginationParams, MAX_PAGE_SIZE, PaginationQueryDto } from '../dist/src/utl/table.util.js';
import { TASK_FILTER_CONFIG } from '../dist/src/mod/tsk/tsk/task.filter.js';
import { UpdateTaskDto } from '../dist/src/mod/tsk/tsk/task.dto.js';
import { TaskController } from '../dist/src/mod/tsk/tsk/tsk.controller.js';
import { TaskService } from '../dist/src/mod/tsk/tsk/tsk.service.js';
import { AllExceptionsFilter } from '../dist/src/utl/all-exceptions.filter.js';

describe('Finding 1: escapeLike for all text operators and search', () => {
  it('escapes %, _, and \\ in plain field, contains, icontains, startswith, endswith, and exact', () => {
    assert.deepEqual(buildGenericPrismaWhere({ title: '%' }, TASK_FILTER_CONFIG), {
      title: { contains: '\\%', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title: '_' }, TASK_FILTER_CONFIG), {
      title: { contains: '\\_', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title: 'a\\b' }, TASK_FILTER_CONFIG), {
      title: { contains: 'a\\\\b', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title__contains: '100%_' }, TASK_FILTER_CONFIG), {
      title: { contains: '100\\%\\_', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title__icontains: '%_' }, TASK_FILTER_CONFIG), {
      title: { contains: '\\%\\_', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title__startswith: '%' }, TASK_FILTER_CONFIG), {
      title: { startsWith: '\\%', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title__endswith: '_' }, TASK_FILTER_CONFIG), {
      title: { endsWith: '\\_', mode: 'insensitive' },
    });
    assert.deepEqual(buildGenericPrismaWhere({ title__exact: '100%_\\x' }, TASK_FILTER_CONFIG), {
      title: { equals: '100\\%\\_\\\\x', mode: 'insensitive' },
    });
  });

  it('escapes %, _, and \\ in search', () => {
    const wherePct = buildGenericPrismaWhere({ search: '%' }, TASK_FILTER_CONFIG);
    assert.deepEqual(wherePct.OR, [
      { title: { contains: '\\%', mode: 'insensitive' } },
      { description: { contains: '\\%', mode: 'insensitive' } },
    ]);

    const whereUnder = buildGenericPrismaWhere({ search: '_' }, TASK_FILTER_CONFIG);
    assert.deepEqual(whereUnder.OR, [
      { title: { contains: '\\_', mode: 'insensitive' } },
      { description: { contains: '\\_', mode: 'insensitive' } },
    ]);

    const whereSlash = buildGenericPrismaWhere({ search: 'a\\b' }, TASK_FILTER_CONFIG);
    assert.deepEqual(whereSlash.OR, [
      { title: { contains: 'a\\\\b', mode: 'insensitive' } },
      { description: { contains: 'a\\\\b', mode: 'insensitive' } },
    ]);
  });

  it('rejects NUL characters in query params', () => {
    assert.throws(() => buildGenericPrismaWhere({ title: 'abc\u0000' }, TASK_FILTER_CONFIG), BadRequestException);
  });
});

describe('Finding 3: deleted_at filter is not overwritten by default active filter', () => {
  it('combines default active filter with deleted_at__range using AND', async () => {
    let capturedWhere;
    const mockDelegate = {
      count: async ({ where }) => {
        capturedWhere = where;
        return 0;
      },
      findMany: async () => [],
    };
    const service = new BaseCrudService(mockDelegate, TASK_FILTER_CONFIG, 'Task');
    await service.list({ deleted_at__range: '2026-01-01,2026-12-31' });

    assert.ok(Array.isArray(capturedWhere.AND), 'where.AND should be an array');
    assert.deepEqual(capturedWhere.AND[0], { is_active: true, deleted_at: null });
    assert.ok(capturedWhere.AND[1].deleted_at, 'deleted_at range should be preserved');
  });

  it('allows deleted_at__range when is_active=false is explicitly passed', async () => {
    let capturedWhere;
    const mockDelegate = {
      count: async ({ where }) => {
        capturedWhere = where;
        return 1;
      },
      findMany: async () => [],
    };
    const service = new BaseCrudService(mockDelegate, TASK_FILTER_CONFIG, 'Task');
    await service.list({ deleted_at__range: '2026-01-01,2026-12-31', is_active: 'false' });

    assert.equal(capturedWhere.is_active, false);
    assert.ok(capturedWhere.deleted_at.gte instanceof Date);
    assert.ok(capturedWhere.deleted_at.lte instanceof Date);
  });
});

describe('Finding 4: repeated query parameters return 400', () => {
  it('throws BadRequestException on repeated status, search, title, and ordering', () => {
    assert.throws(() => buildGenericPrismaWhere({ status: ['red', 'green'] }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaWhere({ search: ['a', 'b'] }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaWhere({ title: ['a', 'b'] }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaOrderBy(['title', '-created_at'], TASK_FILTER_CONFIG), BadRequestException);
  });

  it('still allows repeated id UUIDs', () => {
    const id1 = '01950000-0000-7000-8000-000000000001';
    const id2 = '01950000-0000-7000-8000-000000000002';
    assert.deepEqual(buildGenericPrismaWhere({ id: [id1, id2] }, TASK_FILTER_CONFIG), {
      id: { in: [id1, id2] },
    });
  });
});

describe('Finding 5: PATCH uses UpdateTaskDto for partial and full updates', () => {
  it('updates only provided fields in updateTask without overwriting omitted ones', async () => {
    let updatedData;
    const fakeTask = { id: '01950000-0000-7000-8000-000000000001', title: 'solo titulo', description: 'prev', status: 'red' };
    const mockPrisma = {
      task: {
        updateMany: async ({ data }) => {
          updatedData = data;
          return { count: 1 };
        },
        findFirst: async () => fakeTask,
      },
    };
    const service = new TaskService(mockPrisma);
    const result = await service.updateTask(fakeTask.id, { title: 'solo titulo' });
    assert.deepEqual(updatedData, { title: 'solo titulo' });
    assert.equal(result.description, 'prev');
    assert.equal(result.status, 'red');
  });

  it('rejects null title via ValidationPipe on UpdateTaskDto', async () => {
    const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
    await assert.rejects(
      () => pipe.transform({ title: null }, { type: 'body', metatype: UpdateTaskDto }),
      BadRequestException,
    );
  });
});

describe('Finding 6: detail GET is_active validation', () => {
  it('rejects ?is_active=maybe, unknown params, and repeated params with 400 BadRequestException', () => {
    const pipe = new DetailQueryPipe();
    assert.throws(() => pipe.transform({ is_active: 'maybe' }), BadRequestException);
    assert.throws(() => pipe.transform({ is_active: 'abc' }), BadRequestException);
    assert.throws(() => pipe.transform({ is_active: ['true', 'false'] }), BadRequestException);
    assert.throws(() => pipe.transform({ foo: 'bar' }), BadRequestException);
    assert.deepEqual(pipe.transform({}), {});
    assert.deepEqual(pipe.transform({ is_active: 'true' }), { isActive: true });
    assert.deepEqual(pipe.transform({ is_active: 'TRUE' }), { isActive: true });
    assert.deepEqual(pipe.transform({ is_active: '1' }), { isActive: true });
    assert.deepEqual(pipe.transform({ is_active: 'false' }), { isActive: false });
    assert.deepEqual(pipe.transform({ is_active: '0' }), { isActive: false });
  });
});

describe('Round 3: reject unknown query parameters and invalid ordering', () => {
  it('throws BadRequestException on unknown query params', () => {
    assert.throws(() => buildGenericPrismaWhere({ foo: 'bar' }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaWhere({ page_size: '2' }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaWhere({ 'title[contains]': 'x' }, TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaWhere({ '__proto__[x]': '1' }, TASK_FILTER_CONFIG), BadRequestException);
  });

  it('throws BadRequestException on invalid ordering fields', () => {
    assert.throws(() => buildGenericPrismaOrderBy('nonexistent', TASK_FILTER_CONFIG), BadRequestException);
    assert.throws(() => buildGenericPrismaOrderBy('-password', TASK_FILTER_CONFIG), BadRequestException);
    assert.deepEqual(buildGenericPrismaOrderBy('-created_at,title', TASK_FILTER_CONFIG), [
      { created_at: 'desc' },
      { title: 'asc' },
    ]);
  });
});

describe('HTTP-level Fastify + global ValidationPipe integration', () => {
  it('returns 400 for invalid detail is_active, unknown params, and invalid ordering through full NestJS pipeline', async () => {
    const sampleId = '01950000-0000-7000-8000-000000000001';
    const fakeTask = { id: sampleId, title: 'T1', description: null, status: 'yellow', is_active: true };
    const mockDelegate = {
      count: async () => 1,
      findMany: async () => [fakeTask],
      findFirst: async ({ where }) => (where.is_active === true ? fakeTask : null),
    };
    const crud = new BaseCrudService(mockDelegate, TASK_FILTER_CONFIG, 'Task');
    const mockTaskService = {
      listTask: (q) => crud.list(q),
      detailTask: (id, isActive = true) => crud.detail(id, isActive),
      updateTask: async (_id, dto) => ({ ...fakeTask, ...dto }),
      deleteTask: async () => ({ ...fakeTask, is_active: false }),
      restoreTask: async () => ({ ...fakeTask, is_active: true }),
    };

    class TestTaskModule {}
    Module({
      controllers: [TaskController],
      providers: [{ provide: TaskService, useValue: mockTaskService }],
    })(TestTaskModule);

    const app = await NestFactory.create(TestTaskModule, new FastifyAdapter(), { logger: false });
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();

    const fastify = app.getHttpAdapter().getInstance();
    try {
      for (const bad of ['maybe', 'abc', 'invalid']) {
        const res = await fastify.inject({ method: 'GET', url: `/api/task/${sampleId}?is_active=${bad}` });
        assert.equal(res.statusCode, 400, `expected 400 for is_active=${bad}, got ${res.statusCode}`);
      }
      assert.equal((await fastify.inject({ method: 'GET', url: `/api/task/${sampleId}?foo=bar` })).statusCode, 400);
      assert.equal((await fastify.inject({ method: 'GET', url: `/api/task/${sampleId}?is_active=true` })).statusCode, 200);
      assert.equal((await fastify.inject({ method: 'GET', url: `/api/task/${sampleId}?is_active=false` })).statusCode, 404);

      for (const badQuery of ['foo=bar', 'page_size=2', 'title[contains]=x', '__proto__[x]=1', 'ordering=nonexistent', 'ordering=-password']) {
        const res = await fastify.inject({ method: 'GET', url: `/api/task?${badQuery}` });
        assert.equal(res.statusCode, 400, `expected 400 for ?${badQuery}, got ${res.statusCode}`);
      }
      assert.equal((await fastify.inject({ method: 'GET', url: '/api/task?ordering=-created_at' })).statusCode, 200);
      assert.equal((await fastify.inject({ method: 'PUT', url: `/api/task/${sampleId}/update`, payload: { title: 'x' } })).statusCode, 404);
      assert.equal((await fastify.inject({ method: 'DELETE', url: `/api/task/${sampleId}/delete` })).statusCode, 404);
      assert.equal((await fastify.inject({ method: 'PATCH', url: `/api/task/${sampleId}/update`, payload: { title: 'x' } })).statusCode, 200);
      assert.equal((await fastify.inject({ method: 'PATCH', url: `/api/task/${sampleId}/delete` })).statusCode, 200);
      assert.equal((await fastify.inject({ method: 'PATCH', url: `/api/task/${sampleId}/restore` })).statusCode, 200);
    } finally {
      await app.close();
    }
  });
});

describe('Finding 7: MAX_PAGE_SIZE=1000 and size=0 unlimited', () => {
  it('sets MAX_PAGE_SIZE to 1000 and omits take when size=0', async () => {
    assert.equal(MAX_PAGE_SIZE, 1000);
    assert.deepEqual(getPaginationParams({ size: 0 }), {
      page: 1,
      size: 0,
      skip: undefined,
      take: undefined,
    });

    let findManyArgs;
    const mockDelegate = {
      count: async () => 15000,
      findMany: async (args) => {
        findManyArgs = args;
        return [];
      },
    };
    const service = new BaseCrudService(mockDelegate, TASK_FILTER_CONFIG, 'Task');
    const res = await service.list({ size: 0 });
    assert.equal('take' in findManyArgs, false);
    assert.equal(res.size, 0);
    assert.equal(res.page, 1);
    assert.equal(res.next, null);
    assert.equal(res.previous, null);
    assert.equal(res.last, 1);
  });

  it('validates size=999 and size=1000 as valid, and size=1001 and size=5000 as 400', async () => {
    const pipe = new ValidationPipe({ expectedType: PaginationQueryDto, transform: true });
    const ok999 = await pipe.transform({ size: '999' }, { type: 'query', metatype: PaginationQueryDto });
    assert.equal(ok999.size, 999);
    const ok1000 = await pipe.transform({ size: '1000' }, { type: 'query', metatype: PaginationQueryDto });
    assert.equal(ok1000.size, 1000);

    await assert.rejects(
      () => pipe.transform({ size: '1001' }, { type: 'query', metatype: PaginationQueryDto }),
      BadRequestException,
    );
    await assert.rejects(
      () => pipe.transform({ size: '5000' }, { type: 'query', metatype: PaginationQueryDto }),
      BadRequestException,
    );
  });
});
