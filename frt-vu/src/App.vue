<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { authSession } from './cor/auth';
import LytPage from './utl/lyt/adm/LytPage.vue';
import BsePage from './utl/lyt/bse/LytPage.vue';

const route = useRoute();
const router = useRouter();
const isBseLayout = computed(() => route.meta.layout === 'bse');

watch(authSession, (session) => {
  if (!session && route.meta.layout !== 'bse') {
    void router.replace('/login');
  }
});
</script>

<template>
  <BsePage v-if="isBseLayout">
    <RouterView />
  </BsePage>
  <LytPage v-else>
    <RouterView />
  </LytPage>
</template>
