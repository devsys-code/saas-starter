import { describe, expect, it } from 'vitest';
import { normalizeCrudParams } from './crud-params';

describe('normalizeCrudParams', () => {
  it('converts exact date YYYY-MM-DD into local __gte and __lt ISO range with offset', () => {
    const out = normalizeCrudParams({ created_at: '2026-12-12' });
    expect(out['created_at']).toBeUndefined();
    expect(out['created_at__gte']).toMatch(/^2026-12-12T00:00:00[+-]\d{2}:\d{2}$/);
    expect(out['created_at__lt']).toMatch(/^2026-12-13T00:00:00[+-]\d{2}:\d{2}$/);
  });

  it('converts __gte and __lte range dates into local ISO with offset', () => {
    const out = normalizeCrudParams({
      updated_at__gte: '2026-12-10',
      updated_at__lte: '2026-12-12',
    });
    expect(out['updated_at__gte']).toMatch(/^2026-12-10T00:00:00[+-]\d{2}:\d{2}$/);
    expect(out['updated_at__lte']).toBeUndefined();
    expect(out['updated_at__lt']).toMatch(/^2026-12-13T00:00:00[+-]\d{2}:\d{2}$/);
  });

  it('sets is_active=false when deleted_at filter is provided without is_active', () => {
    const out = normalizeCrudParams({ deleted_at: '2026-12-12' });
    expect(out['is_active']).toBe('false');
    expect(out['deleted_at__gte']).toMatch(/^2026-12-12T00:00:00[+-]\d{2}:\d{2}$/);
    expect(out['deleted_at__lt']).toMatch(/^2026-12-13T00:00:00[+-]\d{2}:\d{2}$/);
  });

  it('strips empty, null, and undefined values', () => {
    const out = normalizeCrudParams({ page: 2, search: '', status: undefined });
    expect(out).toEqual({ page: '2' });
  });
});
