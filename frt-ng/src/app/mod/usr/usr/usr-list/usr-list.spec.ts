import { describe, expect, it } from 'vitest';
import { computePagination, selectionFilterSignature } from '../../../../utl/fnc/crud-params';

describe('UsrList helpers', () => {
  it('computes pagination for empty and populated results', () => {
    expect(computePagination(0, 1, 10)).toEqual({
      page: 1,
      size: 10,
      last: 1,
      from: 0,
      to: 0,
    });
    expect(computePagination(42, 5, 10)).toEqual({
      page: 5,
      size: 10,
      last: 5,
      from: 41,
      to: 42,
    });
  });

  it('changes selection filter signature when role or email filter changes', () => {
    const a = selectionFilterSignature({ page: 1, size: 10, role: 'admin' });
    const b = selectionFilterSignature({ page: 3, size: 50, role: 'admin' });
    const c = selectionFilterSignature({ page: 1, size: 10, role: 'member' });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });
});
