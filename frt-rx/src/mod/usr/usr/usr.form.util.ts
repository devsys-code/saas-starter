import type { User, UserRole } from './usr.type.ts';

export type UserFormValidationResult =
  | { ok: true; payload: Partial<User> }
  | { ok: false; field: 'email' | 'password'; errorKey: string };

export function validateUserFormPayload(
  values: { email: string; password: string; role: UserRole },
  initial?: User | null,
): UserFormValidationResult {
  const trimmedEmail = values.email.trim().toLowerCase();
  if (trimmedEmail.length < 3 || trimmedEmail.length > 150 || !trimmedEmail.includes('@')) {
    return { ok: false, field: 'email', errorKey: 'user.validation.emailRequired' };
  }

  const trimmedPass = values.password;
  if (!initial && trimmedPass.length < 6) {
    return { ok: false, field: 'password', errorKey: 'user.validation.passwordMin' };
  }
  if (initial && trimmedPass.length > 0 && trimmedPass.length < 6) {
    return { ok: false, field: 'password', errorKey: 'user.validation.passwordMin' };
  }

  if (initial) {
    const patch: Partial<User> = {};
    if (trimmedEmail !== initial.email) patch.email = trimmedEmail;
    if (values.role !== initial.role) patch.role = values.role;
    if (trimmedPass.length >= 6) patch.password = trimmedPass;
    return { ok: true, payload: patch };
  }

  return {
    ok: true,
    payload: {
      email: trimmedEmail,
      password: trimmedPass,
      role: values.role,
    },
  };
}
