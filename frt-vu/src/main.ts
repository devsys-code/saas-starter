import { VueQueryPlugin } from '@tanstack/vue-query';
import { createApp } from 'vue';
import App from './App.vue';
import { queryClient } from './cor/query';
import { router } from './cor/routes';
import './index.css';

createApp(App)
  .use(VueQueryPlugin, { queryClient })
  .use(router)
  .mount('#app');
