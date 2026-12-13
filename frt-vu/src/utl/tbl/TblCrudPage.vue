<script setup lang="ts">
import LytTitle from '../lyt/adm/LytTitle.vue';
import UiCard from '../uix/UiCard.vue';

defineProps<{ title: string }>();
</script>

<template>
  <section class="flex min-h-0 flex-1 flex-col gap-1 animate-slide-in">
    <LytTitle :title="title">
      <slot name="actions" />
    </LytTitle>
    <UiCard class="flex min-h-0 flex-1 flex-col overflow-hidden"><slot /></UiCard>
  </section>
</template>
