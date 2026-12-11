import { Routes } from '@angular/router';
import { accessGuard } from './cor/access-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'task', pathMatch: 'full' },
  {
    path: 'dashboard',
    canActivate: [accessGuard],
    loadComponent: () => import('./mod/dsh/dsh-page/dsh-page').then((m) => m.DshPage),
  },
  {
    path: 'task',
    canActivate: [accessGuard],
    loadComponent: () => import('./mod/tsk/tsk/tsk-page/tsk-page').then((m) => m.TskPage),
  },
  { path: '**', redirectTo: 'task' },
];
