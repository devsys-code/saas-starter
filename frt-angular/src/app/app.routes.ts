import { Component, inject } from '@angular/core';
import { Router, type Routes } from '@angular/router';
import { authGuard, guestGuard, roleGuard } from './cor/rtr/guards';
import { AuthService } from './cor/ser/auth.service';
import { APP_POLICY } from './cor/ser/models';
import { Shell } from './shr/cmp/shell';
import { CurrencyPage } from './mod/fin/cur/cur.page';
import { ExchangeRatePage } from './mod/fin/fxr/fxr.page';
import { PaymentPage } from './mod/tnt/pay/pay.page';
import { SubscriptionPage } from './mod/tnt/sub/sub.page';
import { TenantPage } from './mod/tnt/tnt/tnt.page';
import { TaskPage } from './mod/tsk/tsk/tsk.page';
import { PersonPage } from './mod/usr/per/per.page';
import { UserPage } from './mod/usr/usr/usr.page';
import { LoginPage } from './mod/uth/login';
import { ProfilePage } from './mod/uth/profile';
import { RegisterTenantPage } from './mod/uth/register-tenant';

@Component({ template: '' })
class HomeRedirect {
  constructor() {
    const role = inject(AuthService).user()?.role;
    void inject(Router).navigateByUrl(role === 'tenant' ? '/tenants' : '/tasks');
  }
}

export const routes: Routes = [
  {
    path: 'login',
    component: LoginPage,
    canActivate: [guestGuard],
  },
  {
    path: 'register-tenant',
    component: RegisterTenantPage,
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', component: HomeRedirect },
      { path: 'tenants', component: TenantPage, canActivate: [roleGuard(APP_POLICY.tenantOnly)] },
      { path: 'subscriptions', component: SubscriptionPage, canActivate: [roleGuard(APP_POLICY.tenantOnly)] },
      { path: 'payments', component: PaymentPage, canActivate: [roleGuard(APP_POLICY.tenantOnly)] },
      { path: 'users', component: UserPage },
      { path: 'people', component: PersonPage },
      { path: 'tasks', component: TaskPage },
      { path: 'currencies', component: CurrencyPage },
      { path: 'exchange-rates', component: ExchangeRatePage },
      { path: 'profile', component: ProfilePage },
      { path: '**', component: HomeRedirect },
    ],
  },
];
