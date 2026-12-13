import type { Routes } from '@angular/router';

export const USR_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./usr-page/usr-page').then((m) => m.UsrPage),
  },
];
