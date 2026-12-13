import { describe, expect, it } from 'vitest';
import { computePagination } from './tsk.list.util.ts';

describe('computePagination', () => {
  it('computes from, to, and last from requested page and size', () => {
    expect(computePagination(95, 4, 10)).toEqual({
      page: 4,
      size: 10,
      last: 10,
      from: 31,
      to: 40,
    });
  });

  it('caps to at count on the last page', () => {
    expect(computePagination(95, 10, 10)).toEqual({
      page: 10,
      size: 10,
      last: 10,
      from: 91,
      to: 95,
    });
  });

  it('returns from=0, to=0, last=1 when count is 0', () => {
    expect(computePagination(0, 1, 10)).toEqual({
      page: 1,
      size: 10,
      last: 1,
      from: 0,
      to: 0,
    });
  });
});
