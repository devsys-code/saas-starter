import type { Routes } from '@angular/router';

export const PER_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./per-page/per-page').then((m) => m.PerPage),
  },
];
