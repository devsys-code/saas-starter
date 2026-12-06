import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BadRequestException } from '@nestjs/common';
import { buildOrderBy } from './ordering.util.ts';

const allowed = ['id', 'created_at', 'title'] as const;

describe('buildOrderBy', () => {
  it('sin order_by ni order_dir ordena created_at DESC e id DESC', () => {
    assert.deepEqual(buildOrderBy(undefined, undefined, allowed), [
      { created_at: 'desc' },
      { id: 'desc' },
    ]);
  });

  it('respeta el campo pedido y desempatiza por id DESC', () => {
    assert.deepEqual(buildOrderBy('title', 'asc', allowed), [
      { title: 'asc' },
      { id: 'desc' },
    ]);
  });

  it('si se omite order_dir usa desc', () => {
    assert.deepEqual(buildOrderBy('title', undefined, allowed), [
      { title: 'desc' },
      { id: 'desc' },
    ]);
  });

  it('no duplica id cuando el orden principal ya es id', () => {
    assert.deepEqual(buildOrderBy('id', 'asc', allowed), [{ id: 'asc' }]);
  });

  it('rechaza un order_by fuera de la lista', () => {
    assert.throws(
      () => buildOrderBy('secret', 'asc', allowed),
      (error: unknown) => error instanceof BadRequestException,
    );
  });
});
