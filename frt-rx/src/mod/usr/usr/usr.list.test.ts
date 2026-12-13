import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../utl/fnc/crud-params.ts';
import type { UserFilter } from './usr.type.ts';

describe('usr list helpers', () => {
  it('computes pagination bounds for user list', () => {
    expect(computePagination(42, 2, 20)).toEqual({
      page: 2,
      size: 20,
      last: 3,
      from: 21,
      to: 40,
    });
  });

  it('caps to at count on the last page and handles empty results', () => {
    expect(computePagination(42, 3, 20)).toEqual({
      page: 3,
      size: 20,
      last: 3,
      from: 41,
      to: 42,
    });
    expect(computePagination(0, 1, 20)).toEqual({
      page: 1,
      size: 20,
      last: 1,
      from: 0,
      to: 0,
    });
  });

  it('ignores pagination and ordering in selectionFilterSignature', () => {
    const a: UserFilter = { page: 1, size: 10, ordering: 'email', role: 'admin', is_active: true };
    const b: UserFilter = { page: 2, size: 50, ordering: '-email', role: 'admin', is_active: true };
    const c: UserFilter = { page: 1, size: 10, ordering: 'email', role: 'viewer', is_active: true };
    expect(selectionFilterSignature(a)).toBe(selectionFilterSignature(b));
    expect(selectionFilterSignature(a)).not.toBe(selectionFilterSignature(c));
  });
});
