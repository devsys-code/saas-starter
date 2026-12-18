import { USER_ROLE, type UserRole } from '../usr/usr.type.ts';
import type { Person, PersonFormPayload } from './per.type.ts';

export type PersonFormValidationResult =
  | { ok: true; payload: PersonFormPayload }
  | { ok: false; field: 'email' | 'password' | 'role' | 'first_name' | 'last_name' | 'phone'; errorKey: string };

export function validatePersonFormPayload(
  values: { email: string; password: string; role: UserRole; first_name: string; last_name: string; phone: string },
  initial?: Person | null,
  canEditUserFields = true,
): PersonFormValidationResult {
  const trimmedEmail = values.email.trim().toLowerCase();
  if (!initial || canEditUserFields) {
    if (trimmedEmail.length < 3 || trimmedEmail.length > 150 || !trimmedEmail.includes('@')) {
      return { ok: false, field: 'email', errorKey: 'user.validation.emailRequired' };
    }
    if (!initial && values.password.length < 6) {
      return { ok: false, field: 'password', errorKey: 'user.validation.passwordMin' };
    }
    if (initial && values.password.length > 0 && values.password.length < 6) {
      return { ok: false, field: 'password', errorKey: 'user.validation.passwordMin' };
    }
  }

  const trimmedFirst = values.first_name.trim();
  if (trimmedFirst.length < 1 || trimmedFirst.length > 80) {
    return { ok: false, field: 'first_name', errorKey: 'person.validation.firstNameRequired' };
  }

  const trimmedLast = values.last_name.trim();
  if (trimmedLast.length < 1 || trimmedLast.length > 80) {
    return { ok: false, field: 'last_name', errorKey: 'person.validation.lastNameRequired' };
  }

  const normalizedPhone = values.phone.trim() === '' ? null : values.phone.trim();
  if (normalizedPhone !== null && normalizedPhone.length > 30) {
    return { ok: false, field: 'phone', errorKey: 'person.validation.phoneMax' };
  }

  if (initial) {
    const patch: PersonFormPayload = {};
    if (trimmedFirst !== initial.first_name) patch.first_name = trimmedFirst;
    if (trimmedLast !== initial.last_name) patch.last_name = trimmedLast;
    if (normalizedPhone !== (initial.phone ?? null)) patch.phone = normalizedPhone;
    if (canEditUserFields) {
      if (trimmedEmail !== (initial.user_email ?? '')) patch.email = trimmedEmail;
      if (values.password.length > 0) patch.password = values.password;
      if (values.role !== (initial.user_role ?? USER_ROLE.MEMBER)) patch.role = values.role;
    }
    return { ok: true, payload: patch };
  }

  return {
    ok: true,
    payload: {
      email: trimmedEmail,
      password: values.password,
      role: values.role,
      first_name: trimmedFirst,
      last_name: trimmedLast,
      ...(normalizedPhone !== null ? { phone: normalizedPhone } : {}),
    },
  };
}
