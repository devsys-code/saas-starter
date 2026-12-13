import { describe, expect, it } from 'vitest';
import { validatePersonFormPayload } from './per.form.util.ts';

describe('validatePersonFormPayload', () => {
  it('requires user_id on create', () => {
    const res = validatePersonFormPayload(
      { user_id: ' ', first_name: 'Ada', last_name: 'Lovelace', phone: '' },
      null,
    );
    expect(res).toEqual({ ok: false, field: 'user_id', errorKey: 'person.validation.userRequired' });
  });

  it('rejects empty first_name', () => {
    const res = validatePersonFormPayload(
      { user_id: 'u-1', first_name: ' ', last_name: 'Lovelace', phone: '' },
      null,
    );
    expect(res).toEqual({ ok: false, field: 'first_name', errorKey: 'person.validation.firstNameRequired' });
  });

  it('returns only changed fields and null for cleared phone when editing', () => {
    const res = validatePersonFormPayload(
      { user_id: 'u-1', first_name: 'Ada', last_name: 'Byron', phone: '  ' },
      { id: '1', user_id: 'u-1', first_name: 'Ada', last_name: 'Lovelace', phone: '555-0100' },
    );
    expect(res).toEqual({
      ok: true,
      payload: { last_name: 'Byron', phone: null },
    });
  });
});
