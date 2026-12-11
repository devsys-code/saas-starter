<script setup lang="ts">
withDefaults(defineProps<{ label?: string }>(), { label: 'Cargando...' });
</script>

<template>
  <div
    role="status"
    aria-live="polite"
    class="flex items-center justify-center gap-2.5 py-10 text-sm text-muted-foreground"
  >
    <span class="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
    <span>{{ label }}</span>
  </div>
</template>
