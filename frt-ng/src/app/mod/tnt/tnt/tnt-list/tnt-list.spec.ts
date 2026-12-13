import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../../utl/fnc/crud-params';

describe('TntList helpers', () => {
  it('computes pagination from count, page, size, and server last', () => {
    expect(computePagination(25, 2, 10)).toEqual({
      page: 2,
      size: 10,
      last: 3,
      from: 11,
      to: 20,
    });
    expect(computePagination(25, 3, 10, 3)).toEqual({
      page: 3,
      size: 10,
      last: 3,
      from: 21,
      to: 25,
    });
  });

  it('ignores page and size when computing selection filter signature', () => {
    const a = selectionFilterSignature({ page: 1, size: 10, name__icontains: 'acme' });
    const b = selectionFilterSignature({ page: 2, size: 25, name__icontains: 'acme' });
    const c = selectionFilterSignature({ page: 1, size: 10, name__icontains: 'beta' });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});
