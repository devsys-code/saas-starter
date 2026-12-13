import type { Tenant } from './tnt.type.ts';

export type TenantFormValidationResult =
  | { ok: true; payload: Partial<Tenant> }
  | { ok: false; field: 'name' | 'slug'; errorKey: string };

export function validateTenantFormPayload(
  values: { name: string; slug: string },
  initial?: Tenant | null,
): TenantFormValidationResult {
  const trimmedName = values.name.trim();
  if (trimmedName.length < 1 || trimmedName.length > 120) {
    return { ok: false, field: 'name', errorKey: 'tenant.validation.nameRequired' };
  }

  const trimmedSlug = values.slug.trim().toLowerCase();
  if (trimmedSlug.length < 1 || trimmedSlug.length > 80) {
    return { ok: false, field: 'slug', errorKey: 'tenant.validation.slugRequired' };
  }

  if (initial) {
    const patch: Partial<Tenant> = {};
    if (trimmedName !== initial.name) patch.name = trimmedName;
    if (trimmedSlug !== initial.slug) patch.slug = trimmedSlug;
    return { ok: true, payload: patch };
  }

  return {
    ok: true,
    payload: {
      name: trimmedName,
      slug: trimmedSlug,
    },
  };
}
