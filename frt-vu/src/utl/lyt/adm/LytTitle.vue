<script setup lang="ts">
defineProps<{
  title: string;
}>();
</script>

<template>
  <div class="flex shrink-0 flex-wrap items-center justify-between gap-2 px-0.5">
    <div class="min-w-0">
      <h1 class="truncate text-sm font-semibold leading-tight tracking-tight text-foreground">
        {{ title }}
      </h1>
    </div>
    <div v-if="$slots.default" class="flex shrink-0 flex-wrap items-center gap-1.5">
      <slot />
    </div>
  </div>
</template>
