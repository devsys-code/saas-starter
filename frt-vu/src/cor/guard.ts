import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router';

export function accessGuard(
  _to: RouteLocationNormalized,
  _from: RouteLocationNormalized,
  next: NavigationGuardNext,
): void {
  next();
}
