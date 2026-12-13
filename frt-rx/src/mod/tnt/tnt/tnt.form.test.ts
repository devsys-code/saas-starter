import { describe, expect, it } from 'vitest';
import { validateTenantFormPayload } from './tnt.form.util.ts';

describe('validateTenantFormPayload', () => {
  it('rejects empty name', () => {
    const res = validateTenantFormPayload({ name: '  ', slug: 'acme' }, null);
    expect(res).toEqual({ ok: false, field: 'name', errorKey: 'tenant.validation.nameRequired' });
  });

  it('rejects empty slug', () => {
    const res = validateTenantFormPayload({ name: 'Acme', slug: '   ' }, null);
    expect(res).toEqual({ ok: false, field: 'slug', errorKey: 'tenant.validation.slugRequired' });
  });

  it('normalizes slug to lowercase and computes patch when editing', () => {
    const res = validateTenantFormPayload(
      { name: 'Acme Corp', slug: 'ACME-CORP' },
      { id: '1', name: 'Acme Corp', slug: 'acme' },
    );
    expect(res).toEqual({ ok: true, payload: { slug: 'acme-corp' } });
  });
});
