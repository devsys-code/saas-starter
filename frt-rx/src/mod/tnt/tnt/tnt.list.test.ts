import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../utl/fnc/crud-params.ts';
import type { TenantFilter } from './tnt.type.ts';

describe('tnt list helpers', () => {
  it('computes pagination bounds for tenant list', () => {
    expect(computePagination(25, 2, 10)).toEqual({
      page: 2,
      size: 10,
      last: 3,
      from: 11,
      to: 20,
    });
  });

  it('caps to at count on the last page and handles empty results', () => {
    expect(computePagination(25, 3, 10)).toEqual({
      page: 3,
      size: 10,
      last: 3,
      from: 21,
      to: 25,
    });
    expect(computePagination(0, 1, 10)).toEqual({
      page: 1,
      size: 10,
      last: 1,
      from: 0,
      to: 0,
    });
  });

  it('ignores pagination and ordering in selectionFilterSignature', () => {
    const a: TenantFilter = { page: 1, size: 10, ordering: 'name', name: 'Acme', is_active: true };
    const b: TenantFilter = { page: 3, size: 25, ordering: '-slug', name: 'Acme', is_active: true };
    const c: TenantFilter = { page: 1, size: 10, ordering: 'name', name: 'Beta', is_active: true };
    expect(selectionFilterSignature(a)).toBe(selectionFilterSignature(b));
    expect(selectionFilterSignature(a)).not.toBe(selectionFilterSignature(c));
  });
});
