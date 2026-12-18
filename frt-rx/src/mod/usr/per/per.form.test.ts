import { describe, expect, it } from 'vitest';
import { USER_ROLE } from '../usr/usr.type.ts';
import { validatePersonFormPayload } from './per.form.util.ts';

describe('validatePersonFormPayload', () => {
  it('requires valid email and password on create', () => {
    const badEmail = validatePersonFormPayload(
      { email: 'bad', password: 'Password123!', role: USER_ROLE.MEMBER, first_name: 'Ada', last_name: 'Lovelace', phone: '' },
      null,
    );
    expect(badEmail).toEqual({ ok: false, field: 'email', errorKey: 'user.validation.emailRequired' });

    const badPass = validatePersonFormPayload(
      { email: 'ada@acme.com', password: '123', role: USER_ROLE.MEMBER, first_name: 'Ada', last_name: 'Lovelace', phone: '' },
      null,
    );
    expect(badPass).toEqual({ ok: false, field: 'password', errorKey: 'user.validation.passwordMin' });
  });

  it('rejects empty first_name', () => {
    const res = validatePersonFormPayload(
      { email: 'ada@acme.com', password: 'Password123!', role: USER_ROLE.MEMBER, first_name: ' ', last_name: 'Lovelace', phone: '' },
      null,
    );
    expect(res).toEqual({ ok: false, field: 'first_name', errorKey: 'person.validation.firstNameRequired' });
  });

  it('returns only changed fields and null for cleared phone when editing', () => {
    const res = validatePersonFormPayload(
      { email: 'ada@acme.com', password: '', role: USER_ROLE.MEMBER, first_name: 'Ada', last_name: 'Byron', phone: '  ' },
      {
        id: '1',
        user_id: 'u-1',
        user_email: 'ada@acme.com',
        user_role: USER_ROLE.MEMBER,
        first_name: 'Ada',
        last_name: 'Lovelace',
        phone: '555-0100',
      },
    );
    expect(res).toEqual({
      ok: true,
      payload: { last_name: 'Byron', phone: null },
    });
  });
});
