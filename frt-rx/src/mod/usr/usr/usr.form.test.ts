import { describe, expect, it } from 'vitest';
import { validateUserFormPayload } from './usr.form.util.ts';

describe('validateUserFormPayload', () => {
  it('rejects invalid email', () => {
    const res = validateUserFormPayload({ email: 'bad', password: 'Secret123!', role: 'member' }, null);
    expect(res).toEqual({ ok: false, field: 'email', errorKey: 'user.validation.emailRequired' });
  });

  it('requires password on create', () => {
    const res = validateUserFormPayload({ email: 'a@b.com', password: '123', role: 'member' }, null);
    expect(res).toEqual({ ok: false, field: 'password', errorKey: 'user.validation.passwordMin' });
  });

  it('allows empty password when editing and omits unchanged fields', () => {
    const res = validateUserFormPayload(
      { email: 'a@b.com', password: '', role: 'admin' },
      { id: '1', email: 'a@b.com', role: 'member' },
    );
    expect(res).toEqual({ ok: true, payload: { role: 'admin' } });
  });
});
