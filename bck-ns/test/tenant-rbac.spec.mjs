import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { BadRequestException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  assertJwtSecretConfigured,
  hashPassword,
  signJwt,
  verifyJwt,
  verifyPassword,
} from '../dist/src/utl/security.util.js';
import { enforceActiveAccess, resolveTenantScope, runWithTenantContext } from '../dist/src/utl/tenant.util.js';
import { AuthGuard, RolesGuard } from '../dist/src/utl/auth.guard.js';
import { TaskService } from '../dist/src/mod/tsk/tsk/tsk.service.js';
import { UserService } from '../dist/src/mod/usr/usr/usr.service.js';

const testJwtSecret = 'test-only-secret-for-unit-tests';
process.env.JWT_SECRET = testJwtSecret;

describe('Multi-tenant security & RBAC', () => {
  it('requires JWT_SECRET before startup', () => {
    delete process.env.JWT_SECRET;
    try {
      assert.throws(() => assertJwtSecretConfigured(), /JWT_SECRET must be set/);
    } finally {
      process.env.JWT_SECRET = testJwtSecret;
    }
  });

  it('hashes and verifies passwords with scrypt', () => {
    const hash = hashPassword('MySecret123!');
    assert.ok(hash.startsWith('scrypt$'));
    assert.equal(verifyPassword('MySecret123!', hash), true);
    assert.equal(verifyPassword('WrongPass', hash), false);
  });

  it('signs and verifies JWT claims', () => {
    const token = signJwt({
      sub: '01950000-0000-7000-8000-000000000001',
      tenant_id: '01950000-0000-7000-8000-000000000000',
      email: 'admin@acme.com',
      role: 'admin',
    });
    const claims = verifyJwt(token);
    assert.ok(claims);
    assert.equal(claims.sub, '01950000-0000-7000-8000-000000000001');
    assert.equal(claims.role, 'admin');
    assert.equal(verifyJwt(`${token}tampered`), null);
  });

  it('enforces tenant isolation and active-only access by role', () => {
    const adminCtx = {
      userId: 'u1',
      tenantId: 't1',
      email: 'a@t1.com',
      role: 'admin',
      requestedTenantId: 't2',
    };
    assert.throws(() => resolveTenantScope(adminCtx), ForbiddenException);

    const globalCtx = {
      userId: 'u0',
      tenantId: 't0',
      email: 'root@sys.com',
      role: 'tenant',
      requestedTenantId: 't2',
    };
    assert.equal(resolveTenantScope(globalCtx), 't2');

    const memberCtx = { userId: 'u2', tenantId: 't1', email: 'm@t1.com', role: 'member' };
    assert.throws(() => enforceActiveAccess(memberCtx, 'false'), ForbiddenException);
    assert.doesNotThrow(() => enforceActiveAccess(adminCtx, 'false'));
  });

  it('AuthGuard & RolesGuard reject missing token and insufficient role', async () => {
    const reflector = new Reflector();
    const guard = new AuthGuard(reflector, {});
    const rolesGuard = new RolesGuard(reflector);

    const req = { headers: {} };
    const ctx = {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({ getRequest: () => req }),
    };

    await assert.rejects(() => guard.canActivate(ctx), UnauthorizedException);

    const token = signJwt({
      sub: '01950000-0000-7000-8000-000000000001',
      tenant_id: '01950000-0000-7000-8000-000000000000',
      email: 'viewer@acme.com',
      role: 'viewer',
    });
    req.headers.authorization = `Bearer ${token}`;
    assert.equal(await guard.canActivate(ctx), true);
    assert.equal(req.tenantContext.role, 'viewer');

    const rolesReflector = { getAllAndOverride: (key) => (key === 'roles' ? ['admin'] : false) };
    const strictRolesGuard = new RolesGuard(rolesReflector);
    assert.throws(() => strictRolesGuard.canActivate(ctx), ForbiddenException);
    assert.equal(rolesGuard.canActivate(ctx), true);
  });

  it('TaskService scopes queries to tenant_id and member user_id via AsyncLocalStorage', async () => {
    let capturedWhere;
    const mockPrisma = {
      task: {
        count: async ({ where }) => {
          capturedWhere = where;
          return 0;
        },
        findMany: async () => [],
      },
    };
    const svc = new TaskService(mockPrisma);
    await runWithTenantContext(
      { userId: 'u-member', tenantId: 't-1', email: 'm@t1.com', role: 'member' },
      () => svc.listTask({}),
    );
    assert.deepEqual(capturedWhere, {
      AND: [
        { tenant_id: 't-1' },
        { user_id: 'u-member' },
        { is_active: true, deleted_at: null },
      ],
    });
  });

  it('enforceActiveAccess rejects all falsey is_active variants for member and viewer', () => {
    const variants = ['False', 'no', ' false', 'false', '0', false, 0];
    for (const role of ['member', 'viewer']) {
      const ctx = { userId: 'u1', tenantId: 't1', email: `${role}@t1.com`, role };
      for (const value of variants) {
        assert.throws(() => enforceActiveAccess(ctx, value), ForbiddenException);
      }
      assert.doesNotThrow(() => enforceActiveAccess(ctx, 'true'));
    }
  });

  it('UserService.deleteUser rejects self-deletion and deleting the last active admin', async () => {
    const mockPrisma = {
      user: {
        findFirst: async ({ where }) => ({ id: where.id, tenant_id: 't-1', role: 'admin', is_active: true }),
        count: async () => 0,
        updateMany: async () => ({ count: 1 }),
      },
    };
    const svc = new UserService(mockPrisma);

    await assert.rejects(
      () =>
        runWithTenantContext(
          { userId: 'admin-1', tenantId: 't-1', email: 'a1@t1.com', role: 'admin' },
          () => svc.deleteUser('admin-1'),
        ),
      ForbiddenException,
    );

    await assert.rejects(
      () =>
        runWithTenantContext(
          { userId: 'admin-1', tenantId: 't-1', email: 'a1@t1.com', role: 'admin' },
          () => svc.deleteUser('admin-2'),
        ),
      BadRequestException,
    );
  });
});
