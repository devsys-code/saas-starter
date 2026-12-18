import { Routes } from '@angular/router';
import { accessGuard, guestGuard } from './cor/access-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'task', pathMatch: 'full' },
  {
    path: '',
    data: { layout: 'bse' },
    canActivate: [guestGuard],
    loadComponent: () => import('./utl/lyt/bse/page/page').then((m) => m.BsePage),
    children: [
      {
        path: 'login',
        loadComponent: () => import('./mod/bse/login-page/login-page').then((m) => m.LoginPage),
      },
      {
        path: 'register',
        loadComponent: () => import('./mod/bse/register-page/register-page').then((m) => m.RegisterPage),
      },
    ],
  },
  {
    path: '',
    data: { layout: 'adm' },
    canActivate: [accessGuard],
    loadComponent: () => import('./utl/lyt/adm/page/page').then((m) => m.Page),
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./mod/dsh/dsh-page/dsh-page').then((m) => m.DshPage),
      },
      {
        path: 'tenant',
        loadChildren: () => import('./mod/tnt/tnt/tnt.routes').then((m) => m.TNT_ROUTES),
      },
      {
        path: 'user',
        loadChildren: () => import('./mod/usr/usr/usr.routes').then((m) => m.USR_ROUTES),
      },
      {
        path: 'person',
        loadChildren: () => import('./mod/usr/per/per.routes').then((m) => m.PER_ROUTES),
      },
      {
        path: 'task',
        loadChildren: () => import('./mod/tsk/tsk/tsk.routes').then((m) => m.TSK_ROUTES),
      },
      {
        path: 'currency',
        loadComponent: () => import('./mod/fin/cur/cur-page/cur-page').then((m) => m.CurPage),
      },
      {
        path: 'exchange-rate',
        loadComponent: () => import('./mod/fin/rat/rat-page/rat-page').then((m) => m.RatPage),
      },
      {
        path: 'subscription',
        loadComponent: () => import('./mod/sub/sub/sub-page/sub-page').then((m) => m.SubPage),
      },
      {
        path: 'payment',
        loadComponent: () => import('./mod/sub/pay/pay-page/pay-page').then((m) => m.PayPage),
      },
    ],
  },
  { path: '**', redirectTo: 'task' },
];
