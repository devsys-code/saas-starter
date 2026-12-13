<script setup lang="ts">
import LytHeader from './LytHeader.vue';
import LytMain from './LytMain.vue';
</script>

<template>
  <div class="flex min-h-dvh flex-col bg-background text-foreground">
    <LytHeader />
    <LytMain>
      <slot />
    </LytMain>
  </div>
</template>
