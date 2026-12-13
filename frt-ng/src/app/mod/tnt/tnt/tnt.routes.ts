import type { Routes } from '@angular/router';

export const TNT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tnt-page/tnt-page').then((m) => m.TntPage),
  },
];
