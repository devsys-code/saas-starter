import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../utl/fnc/crud-params.ts';
import type { PersonFilter } from './per.type.ts';

describe('per list helpers', () => {
  it('computes pagination bounds for person list', () => {
    expect(computePagination(15, 2, 10)).toEqual({
      page: 2,
      size: 10,
      last: 2,
      from: 11,
      to: 15,
    });
  });

  it('handles empty results with from=0, to=0, last=1', () => {
    expect(computePagination(0, 1, 10)).toEqual({
      page: 1,
      size: 10,
      last: 1,
      from: 0,
      to: 0,
    });
  });

  it('ignores pagination and ordering in selectionFilterSignature', () => {
    const a: PersonFilter = { page: 1, size: 10, ordering: 'first_name', first_name: 'Ana' };
    const b: PersonFilter = { page: 4, size: 25, ordering: '-last_name', first_name: 'Ana' };
    const c: PersonFilter = { page: 1, size: 10, ordering: 'first_name', first_name: 'Luis' };
    expect(selectionFilterSignature(a)).toBe(selectionFilterSignature(b));
    expect(selectionFilterSignature(a)).not.toBe(selectionFilterSignature(c));
  });
});
