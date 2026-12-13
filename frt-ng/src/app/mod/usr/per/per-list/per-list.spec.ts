import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../../utl/fnc/crud-params';

describe('PerList helpers', () => {
  it('computes pagination bounds accurately', () => {
    expect(computePagination(15, 1, 10)).toEqual({
      page: 1,
      size: 10,
      last: 2,
      from: 1,
      to: 10,
    });
    expect(computePagination(15, 2, 10)).toEqual({
      page: 2,
      size: 10,
      last: 2,
      from: 11,
      to: 15,
    });
  });

  it('changes selection filter signature when person filters change', () => {
    const a = selectionFilterSignature({ page: 1, size: 10, first_name__icontains: 'ada' });
    const b = selectionFilterSignature({ page: 2, size: 20, first_name__icontains: 'ada' });
    const c = selectionFilterSignature({ page: 1, size: 10, last_name__icontains: 'lovelace' });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});
