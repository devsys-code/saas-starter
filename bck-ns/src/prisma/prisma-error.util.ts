export const buildActiveFilter = (isActive = true) =>
  isActive ? { is_active: true, deleted_at: null } : { is_active: false, deleted_at: { not: null } };
