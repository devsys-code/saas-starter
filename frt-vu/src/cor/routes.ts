import { createRouter, createWebHistory } from 'vue-router';
import { accessGuard, guestGuard } from './guard';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/task' },
    {
      path: '/login',
      name: 'login',
      meta: { layout: 'bse' },
      beforeEnter: guestGuard,
      component: () => import('../mod/bse/login.page.vue'),
    },
    {
      path: '/register',
      name: 'register',
      meta: { layout: 'bse' },
      beforeEnter: guestGuard,
      component: () => import('../mod/bse/register.page.vue'),
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/dsh/dsh.page.vue'),
    },
    {
      path: '/tenant',
      name: 'tenant',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/tnt/tnt/tnt.page.vue'),
    },
    {
      path: '/user',
      name: 'user',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/usr/usr/usr.page.vue'),
    },
    {
      path: '/person',
      name: 'person',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/usr/per/per.page.vue'),
    },
    {
      path: '/task',
      name: 'task',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/tsk/tsk/tsk.page.vue'),
    },
    {
      path: '/currency',
      name: 'currency',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/fin/cur/cur.page.vue'),
    },
    {
      path: '/exchange-rate',
      name: 'exchange-rate',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/fin/rat/rat.page.vue'),
    },
    {
      path: '/subscription',
      name: 'subscription',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/sub/sub/sub.page.vue'),
    },
    {
      path: '/payment',
      name: 'payment',
      meta: { layout: 'adm' },
      beforeEnter: accessGuard,
      component: () => import('../mod/sub/pay/pay.page.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/task' },
  ],
});
