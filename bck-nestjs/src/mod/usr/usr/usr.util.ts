import type { PasswordHasher } from '@nestjs/authentication';

export const mapUserPassword = async (
  raw: Record<string, unknown>,
  hasher: PasswordHasher,
) => ({
  ...raw,
  ...(typeof raw.password === 'string'
    ? { password: await hasher.hash(raw.password) }
    : {}),
});

export const userSelect = {
  id: true,
  tenant_id: true,
  email: true,
  role: true,
  is_active: true,
  created_at: true,
  updated_at: true,
  deleted_at: true,
} as const;

/** Usuario activo cuyo tenant también está activo (el rol global `tenant` no depende de su tenant). */
export const activeUserWhere = {
  is_active: true,
  deleted_at: null,
  OR: [
    { role: 'tenant' as const },
    { tenant: { is_active: true, deleted_at: null } },
  ],
};
