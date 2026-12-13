import type { NavigationGuard } from 'vue-router';
import { getSession } from './auth';

export const accessGuard: NavigationGuard = () => {
  if (!getSession()?.access_token) {
    return '/login';
  }
  return true;
};

export const guestGuard: NavigationGuard = () => {
  if (getSession()?.access_token) {
    return '/task';
  }
  return true;
};
