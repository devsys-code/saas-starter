import type { Routes } from '@angular/router';

export const TSK_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tsk-page/tsk-page').then((m) => m.TskPage),
  },
];
