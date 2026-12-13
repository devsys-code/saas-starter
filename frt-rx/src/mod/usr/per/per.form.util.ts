import type { Person } from './per.type.ts';

export type PersonFormValidationResult =
  | { ok: true; payload: Partial<Person> }
  | { ok: false; field: 'user_id' | 'first_name' | 'last_name' | 'phone'; errorKey: string };

export function validatePersonFormPayload(
  values: { user_id: string; first_name: string; last_name: string; phone: string },
  initial?: Person | null,
): PersonFormValidationResult {
  const trimmedUserId = values.user_id.trim();
  if (!initial && trimmedUserId.length < 1) {
    return { ok: false, field: 'user_id', errorKey: 'person.validation.userRequired' };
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
    const patch: Partial<Person> = {};
    if (trimmedFirst !== initial.first_name) patch.first_name = trimmedFirst;
    if (trimmedLast !== initial.last_name) patch.last_name = trimmedLast;
    if (normalizedPhone !== (initial.phone ?? null)) patch.phone = normalizedPhone;
    return { ok: true, payload: patch };
  }

  return {
    ok: true,
    payload: {
      user_id: trimmedUserId,
      first_name: trimmedFirst,
      last_name: trimmedLast,
      ...(normalizedPhone !== null ? { phone: normalizedPhone } : {}),
    },
  };
}
