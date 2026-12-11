import { createRouter, createWebHistory } from 'vue-router';
import { accessGuard } from './guard';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/task' },
    {
      path: '/dashboard',
      name: 'dashboard',
      beforeEnter: accessGuard,
      component: () => import('../mod/dsh/dsh.page.vue'),
    },
    {
      path: '/task',
      name: 'task',
      beforeEnter: accessGuard,
      component: () => import('../mod/tsk/tsk/tsk.page.vue'),
    },
    { path: '/:pathMatch(.*)*', redirect: '/task' },
  ],
});
